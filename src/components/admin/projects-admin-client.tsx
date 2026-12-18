"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveProjectAction } from "@/server/actions/admin-content.actions";
import {
  Plus,
  Trash2,
  CheckCircle2,
  Share2,
  Link2,
  Image as ImageIcon,
  Upload,
  Search,
  X,
  ExternalLink,
  Sparkles,
  FileText,
  Globe,
  Server,
} from "lucide-react";

export interface ProjectOpsMeta {
  goLiveDate?: string;
  domainName?: string;
  domainRegistrar?: string;
  domainRegisteredDate?: string;
  domainExpiryDate?: string;
  hostingProvider?: string;
  hostingPurchasedDate?: string;
  hostingExpiryDate?: string;
  renewalNotes?: string;
}

function getRenewalAlert(meta?: ProjectOpsMeta): { label: string; tone: "red" | "amber" | "green" } | null {
  if (!meta) return null;
  const dates = [
    { kind: "Domain", val: meta.domainExpiryDate },
    { kind: "Hosting", val: meta.hostingExpiryDate },
  ].filter((d) => Boolean(d.val));
  if (dates.length === 0) return null;

  const now = Date.now();
  let worstDays = Infinity;
  let worstKind = "";
  for (const d of dates) {
    const ms = new Date(d.val!).getTime();
    if (Number.isNaN(ms)) continue;
    const days = Math.ceil((ms - now) / (1000 * 60 * 60 * 24));
    if (days < worstDays) {
      worstDays = days;
      worstKind = d.kind;
    }
  }
  if (worstDays === Infinity) return null;
  if (worstDays < 0) return { label: `${worstKind} Expired`, tone: "red" };
  if (worstDays <= 30) return { label: `${worstKind} in ${worstDays}d`, tone: "amber" };
  return { label: `${worstKind} OK (${worstDays}d)`, tone: "green" };
}

function LogoThumb({ url, label, size = "md" }: { url?: string; label: string; size?: "sm" | "md" }) {
  const [failed, setFailed] = useState(false);
  const dim = size === "sm" ? "h-9 w-9 rounded-lg" : "h-10 w-10 rounded-xl";
  const initials = (label || "CL").trim().slice(0, 2).toUpperCase();

  return (
    <div
      className={`flex ${dim} shrink-0 items-center justify-center overflow-hidden border border-white/10 bg-white/95 p-1`}
    >
      {url && !failed ? (
        <img
          src={url}
          alt={label}
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      ) : (
        <span className="font-mono text-[11px] font-bold text-[#0f172a]">{initials}</span>
      )}
    </div>
  );
}

export interface AdminProjectItem {
  id: string;
  slug: string;
  isDemo: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  coverUrl: string;
  logoUrl: string;
  videoType: string;
  videoUrl: string;
  techStack: string[];
  opsMeta: ProjectOpsMeta;
  en: {
    title: string;
    clientName: string;
    industry: string;
    summary: string;
    challenge: string;
    solution: string;
    result: string;
  };
  si: {
    title: string;
    clientName: string;
    industry: string;
    summary: string;
    challenge: string;
    solution: string;
    result: string;
  };
  links: {
    label: string;
    url: string;
    type: "LIVE_SITE" | "DEMO" | "APP" | "SOCIAL" | "OTHER";
  }[];
  socialWork: {
    platform: string;
    handle: string;
    profileUrl: string;
    enSummary: string;
    siSummary: string;
  }[];
}

function createEmptyProject(): AdminProjectItem {
  return {
    id: "",
    slug: `client-project-${Date.now().toString().slice(-4)}`,
    isDemo: false,
    isFeatured: true,
    isPublished: true,
    coverUrl: "",
    logoUrl: "",
    videoType: "youtube",
    videoUrl: "",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS"],
    opsMeta: {
      goLiveDate: "",
      domainName: "",
      domainRegistrar: "",
      domainRegisteredDate: "",
      domainExpiryDate: "",
      hostingProvider: "",
      hostingPurchasedDate: "",
      hostingExpiryDate: "",
      renewalNotes: "",
    },
    en: {
      title: "",
      clientName: "",
      industry: "",
      summary: "",
      challenge: "",
      solution: "",
      result: "",
    },
    si: {
      title: "",
      clientName: "",
      industry: "",
      summary: "",
      challenge: "",
      solution: "",
      result: "",
    },
    links: [{ label: "Visit Live Website", url: "", type: "LIVE_SITE" }],
    socialWork: [],
  };
}

export function ProjectsAdminClient({
  csrfToken,
  initialProjects,
}: {
  csrfToken: string;
  initialProjects: AdminProjectItem[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selected, setSelected] = useState<AdminProjectItem | null>(null);
  const [editorTab, setEditorTab] = useState<"basics" | "story" | "links" | "ops">("basics");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [msg, setMsg] = useState<string | null>(null);
  const [uploadingField, setUploadingField] = useState<"coverUrl" | "logoUrl" | null>(null);

  const stats = useMemo(() => {
    const published = initialProjects.filter((p) => p.isPublished).length;
    const spotlight = initialProjects.filter((p) => p.isFeatured && p.isPublished).length;
    return { total: initialProjects.length, published, spotlight };
  }, [initialProjects]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialProjects.filter((p) => {
      if (statusFilter === "published" && !p.isPublished) return false;
      if (statusFilter === "draft" && p.isPublished) return false;
      if (!q) return true;
      return (
        p.en.title.toLowerCase().includes(q) ||
        p.en.clientName.toLowerCase().includes(q) ||
        p.en.industry.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
      );
    });
  }, [initialProjects, search, statusFilter]);

  const openEditor = (item: AdminProjectItem) => {
    setSelected(item);
    setEditorTab("basics");
    setMsg(null);
  };

  const handleImageUpload = async (
    file: File | undefined,
    field: "coverUrl" | "logoUrl"
  ) => {
    if (!file || !selected) return;
    setUploadingField(field);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append("csrfToken", csrfToken);
      fd.append("file", file);
      fd.append(
        "altText",
        `${selected.en.clientName || selected.en.title || selected.slug || "Client project"} ${
          field === "logoUrl" ? "logo" : "preview"
        }`
      );
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as {
        ok: boolean;
        media?: { publicUrl: string };
        error?: string;
      };
      if (data.ok && data.media?.publicUrl) {
        setSelected((prev) => (prev ? { ...prev, [field]: data.media!.publicUrl } : prev));
        setMsg(
          field === "logoUrl"
            ? "Client logo uploaded — click Save Project to publish."
            : "Showcase preview uploaded — click Save Project to publish."
        );
      } else {
        setMsg(data.error ?? "Upload failed.");
      }
    } catch {
      setMsg("Network error while uploading image.");
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setMsg(null);
    startTransition(async () => {
      const res = await saveProjectAction({
        csrfToken,
        id: selected.id || undefined,
        slug: selected.slug,
        isDemo: selected.isDemo,
        isFeatured: selected.isFeatured,
        isPublished: selected.isPublished,
        coverUrl: selected.coverUrl || undefined,
        logoUrl: selected.logoUrl || undefined,
        videoType: selected.videoType || undefined,
        videoUrl: selected.videoUrl || undefined,
        techStack: selected.techStack.filter(Boolean),
        opsMeta: selected.opsMeta,
        en: selected.en,
        si: selected.si,
        links: selected.links.filter((l) => l.label && l.url),
        socialWork: selected.socialWork.filter((sw) => sw.platform && sw.enSummary),
      });
      if (res.ok) {
        setMsg("Project saved & public cache refreshed!");
        router.refresh();
      } else {
        setMsg(res.error ?? "Failed to save project.");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Header + Quick KPIs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Live Work &amp; Client Projects</h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage published client launches, showcase images, and case studies.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor(createEmptyProject())}
          className="keep-white inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-500 transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Project</span>
        </button>
      </div>

      {/* Compact Stats + Search & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0d1326] p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: "all", label: `All (${stats.total})` },
              { key: "published", label: `Published (${stats.published})` },
              { key: "draft", label: `Drafts (${stats.total - stats.published})` },
            ] as const
          ).map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setStatusFilter(f.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === f.key
                  ? "keep-white bg-emerald-600 text-white"
                  : "bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {f.label}
            </button>
          ))}
          <span className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
            <Sparkles className="h-3 w-3" />
            {stats.spotlight} on Homepage
          </span>
        </div>

        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client, title, or industry..."
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-400 focus:border-emerald-500/50 focus:outline-none"
          />
        </div>
      </div>

      {msg && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{msg}</span>
          </div>
          <button
            type="button"
            onClick={() => setMsg(null)}
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Clean Primary Client Work Table */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d1326]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-white/[0.03] text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Project &amp; Client</th>
                <th className="px-4 py-3">Industry</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Live Website</th>
                <th className="px-4 py-3 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-slate-200">
              {filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                    No matching projects found.
                  </td>
                </tr>
              ) : (
                filteredProjects.map((p) => {
                  const isActive = selected?.id === p.id && p.id !== "";
                  const liveUrl = p.links[0]?.url;
                  return (
                    <tr
                      key={p.id}
                      onClick={() => openEditor(p)}
                      className={`cursor-pointer transition-colors ${
                        isActive ? "bg-emerald-500/10" : "hover:bg-white/[0.03]"
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <LogoThumb
                            key={`${p.id}-${p.logoUrl}`}
                            url={p.logoUrl}
                            label={p.en.clientName || p.en.title || p.slug}
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-white">
                              {p.en.title || p.slug}
                            </p>
                            <p className="truncate text-[11px] text-slate-400">
                              {p.en.clientName || p.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-300 whitespace-nowrap">
                        {p.en.industry || "—"}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              p.isPublished
                                ? "border border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                                : "border border-white/10 bg-white/10 text-slate-400"
                            }`}
                          >
                            {p.isPublished ? "Published" : "Draft"}
                          </span>
                          {p.isFeatured && (
                            <span className="rounded-full border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                              Spotlight
                            </span>
                          )}
                          {(() => {
                            const alert = getRenewalAlert(p.opsMeta);
                            if (!alert) return null;
                            const cls =
                              alert.tone === "red"
                                ? "border-red-500/40 bg-red-500/15 text-red-300"
                                : alert.tone === "amber"
                                  ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                                  : "border-emerald-500/25 bg-emerald-500/10 text-emerald-300";
                            return (
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${cls}`}
                              >
                                {alert.label}
                              </span>
                            );
                          })()}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {liveUrl ? (
                          <a
                            href={liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-400 hover:underline"
                          >
                            <span>{liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditor(p);
                          }}
                          className={`rounded-lg px-3.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                            isActive
                              ? "keep-white bg-emerald-600 text-white"
                              : "border border-white/15 bg-white/5 text-slate-200 hover:border-emerald-400/50"
                          }`}
                        >
                          {isActive ? "Editing" : "Edit"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Focused Tabbed Editor Panel (Only opens when editing or creating) */}
      {selected && (
        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-2xl border border-emerald-500/30 bg-[#0d1326] p-6 shadow-xl"
        >
          {/* Editor Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-400">
                {selected.id ? "Editing Project" : "New Client Project"}
              </span>
              <h2 className="text-lg font-bold text-white">
                {selected.en.title || "Untitled Project"}
              </h2>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                <span>Close</span>
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="keep-white inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60 cursor-pointer"
              >
                <span>{isPending ? "Saving..." : "Save Project"}</span>
              </button>
            </div>
          </div>

          {/* 4 Clean Editor Tabs */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "basics", label: "1. Basics & Media", icon: ImageIcon },
                { id: "story", label: "2. Case Study Story", icon: FileText },
                { id: "links", label: "3. Links & Social Growth", icon: Globe },
                { id: "ops", label: "4. Hosting & Renewals", icon: Server },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEditorTab(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    editorTab === t.id
                      ? "keep-white bg-emerald-600 text-white"
                      : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: BASICS & MEDIA */}
          {editorTab === "basics" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={selected.en.title}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        en: { ...selected.en, title: e.target.value },
                      })
                    }
                    placeholder="e.g. Ransan Boat House"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Client / Business Name
                  </label>
                  <input
                    type="text"
                    value={selected.en.clientName}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        en: { ...selected.en, clientName: e.target.value },
                      })
                    }
                    placeholder="e.g. Flash International (Pvt) Ltd"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Industry</label>
                  <input
                    type="text"
                    value={selected.en.industry}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        en: { ...selected.en, industry: e.target.value },
                      })
                    }
                    placeholder="e.g. Hospitality & Tourism"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300">URL Slug *</label>
                  <input
                    type="text"
                    required
                    value={selected.slug}
                    onChange={(e) => setSelected({ ...selected, slug: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-mono text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Tech Stack (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={selected.techStack.join(", ")}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        techStack: e.target.value.split(",").map((s) => s.trim()),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div className="flex flex-wrap items-end gap-5 pb-1.5">
                  <label className="flex items-center gap-2 text-xs font-semibold text-emerald-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selected.isPublished}
                      onChange={(e) =>
                        setSelected({ ...selected, isPublished: e.target.checked })
                      }
                      className="h-4 w-4 accent-emerald-600"
                    />
                    <span>Published</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold text-amber-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selected.isFeatured}
                      onChange={(e) =>
                        setSelected({ ...selected, isFeatured: e.target.checked })
                      }
                      className="h-4 w-4 accent-emerald-600"
                    />
                    <span>Spotlight on Home</span>
                  </label>
                </div>
              </div>

              {/* Media Upload + Live Preview */}
              <div className="grid grid-cols-1 gap-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-4 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-7">
                  <div>
                    <label className="block text-xs font-semibold text-slate-200">
                      Showcase Preview Image{" "}
                      <span className="font-mono text-[10px] font-normal text-slate-400">
                        (1440×1500 WebP/JPG)
                      </span>
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        type="text"
                        value={selected.coverUrl}
                        onChange={(e) => setSelected({ ...selected, coverUrl: e.target.value })}
                        placeholder="/images/ransanboathouse.jpg or upload →"
                        className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#060913] px-3 py-2 text-xs text-white"
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{uploadingField === "coverUrl" ? "..." : "Upload"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImageUpload(e.target.files?.[0], "coverUrl")}
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200">
                      Client Logo{" "}
                      <span className="font-mono text-[10px] font-normal text-slate-400">
                        (1:1 PNG/WebP)
                      </span>
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        type="text"
                        value={selected.logoUrl}
                        onChange={(e) => setSelected({ ...selected, logoUrl: e.target.value })}
                        placeholder="/api/media/... or upload →"
                        className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#060913] px-3 py-2 text-xs text-white"
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{uploadingField === "logoUrl" ? "..." : "Upload"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImageUpload(e.target.files?.[0], "logoUrl")}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Crisp Dark Card Preview */}
                <div className="space-y-2.5 lg:col-span-5">
                  <div className="keep-white flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#0e192c] p-2.5">
                    <LogoThumb
                      key={`preview-${selected.logoUrl}`}
                      url={selected.logoUrl}
                      label={selected.en.clientName || selected.en.title || "CL"}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold !text-[#ffffff]">
                        {selected.en.clientName || selected.en.title || "Client Name"}
                      </p>
                      <p className="truncate font-mono text-[11px] !text-[#94a3b8]">
                        {selected.links[0]?.url || `vardhel.com/projects/${selected.slug}`}
                      </p>
                    </div>
                  </div>

                  <div className="keep-white relative flex h-28 w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#0e192c] via-[#111827] to-[#064e3b]">
                    {selected.coverUrl ? (
                      <img
                        src={selected.coverUrl}
                        alt="Preview"
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <span className="font-mono text-[10px] uppercase tracking-widest !text-[#94a3b8]">
                        No Preview Image
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CASE STUDY STORY */}
          {editorTab === "story" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Executive Summary *
                </label>
                <textarea
                  rows={2}
                  required
                  value={selected.en.summary}
                  onChange={(e) =>
                    setSelected({ ...selected, en: { ...selected.en, summary: e.target.value } })
                  }
                  placeholder="Short 1-2 line overview shown on the portfolio card..."
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300">The Challenge</label>
                  <textarea
                    rows={4}
                    value={selected.en.challenge}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        en: { ...selected.en, challenge: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Our Solution</label>
                  <textarea
                    rows={4}
                    value={selected.en.solution}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        en: { ...selected.en, solution: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    The Outcome / Result
                  </label>
                  <textarea
                    rows={4}
                    value={selected.en.result}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        en: { ...selected.en, result: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: LINKS & SOCIAL GROWTH */}
          {editorTab === "links" && (
            <div className="space-y-5">
              {/* Live URLs */}
              <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-4">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-xs font-bold text-white">
                    <Link2 className="h-4 w-4 text-emerald-400" />
                    <span>Live Project URLs</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setSelected({
                        ...selected,
                        links: [
                          ...selected.links,
                          { label: "Visit Live Website", url: "", type: "LIVE_SITE" },
                        ],
                      })
                    }
                    className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-300 cursor-pointer"
                  >
                    + Add URL
                  </button>
                </div>
                {selected.links.map((lnk, idx) => (
                  <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                    <input
                      type="text"
                      value={lnk.label}
                      onChange={(e) => {
                        const next = [...selected.links];
                        next[idx] = { ...lnk, label: e.target.value };
                        setSelected({ ...selected, links: next });
                      }}
                      placeholder="Label"
                      className="sm:col-span-4 rounded-lg border border-white/10 bg-[#060913] px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="url"
                      value={lnk.url}
                      onChange={(e) => {
                        const next = [...selected.links];
                        next[idx] = { ...lnk, url: e.target.value };
                        setSelected({ ...selected, links: next });
                      }}
                      placeholder="https://..."
                      className="sm:col-span-6 rounded-lg border border-white/10 bg-[#060913] px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setSelected({
                          ...selected,
                          links: selected.links.filter((_, i) => i !== idx),
                        })
                      }
                      className="sm:col-span-2 inline-flex items-center justify-center rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-2 text-xs text-red-300 hover:bg-red-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Social Channels */}
              <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-4">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-xs font-bold text-white">
                    <Share2 className="h-4 w-4 text-sky-400" />
                    <span>Social Media Growth Delivered</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setSelected({
                        ...selected,
                        socialWork: [
                          ...selected.socialWork,
                          {
                            platform: "instagram",
                            handle: "",
                            profileUrl: "",
                            enSummary: "",
                            siSummary: "",
                          },
                        ],
                      })
                    }
                    className="rounded-lg border border-sky-500/30 bg-sky-500/15 px-3 py-1 text-[11px] font-semibold text-sky-300 cursor-pointer"
                  >
                    + Add Channel
                  </button>
                </div>
                {selected.socialWork.map((sw, idx) => (
                  <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                    <input
                      type="text"
                      value={sw.platform}
                      onChange={(e) => {
                        const next = [...selected.socialWork];
                        next[idx] = { ...sw, platform: e.target.value };
                        setSelected({ ...selected, socialWork: next });
                      }}
                      placeholder="Platform (FB, IG...)"
                      className="sm:col-span-3 rounded-lg border border-white/10 bg-[#060913] px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="url"
                      value={sw.profileUrl}
                      onChange={(e) => {
                        const next = [...selected.socialWork];
                        next[idx] = { ...sw, profileUrl: e.target.value };
                        setSelected({ ...selected, socialWork: next });
                      }}
                      placeholder="Profile URL"
                      className="sm:col-span-4 rounded-lg border border-white/10 bg-[#060913] px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={sw.enSummary}
                      onChange={(e) => {
                        const next = [...selected.socialWork];
                        next[idx] = { ...sw, enSummary: e.target.value };
                        setSelected({ ...selected, socialWork: next });
                      }}
                      placeholder="What we delivered"
                      className="sm:col-span-4 rounded-lg border border-white/10 bg-[#060913] px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setSelected({
                          ...selected,
                          socialWork: selected.socialWork.filter((_, i) => i !== idx),
                        })
                      }
                      className="sm:col-span-1 inline-flex items-center justify-center rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-red-300 hover:bg-red-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {/* TAB 4: HOSTING & RENEWALS (INTERNAL ONLY) */}
          {editorTab === "ops" && (
            <div className="space-y-5">
              <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
                <strong>Internal Admin Only:</strong> Go-live, domain, and hosting renewal dates are never displayed on the public website.
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Project Go-Live Date
                  </label>
                  <input
                    type="date"
                    value={selected.opsMeta.goLiveDate ?? ""}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        opsMeta: { ...selected.opsMeta, goLiveDate: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Domain Name</label>
                  <input
                    type="text"
                    value={selected.opsMeta.domainName ?? ""}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        opsMeta: { ...selected.opsMeta, domainName: e.target.value },
                      })
                    }
                    placeholder="e.g. ransanboathouse.com"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Domain Registrar
                  </label>
                  <input
                    type="text"
                    value={selected.opsMeta.domainRegistrar ?? ""}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        opsMeta: { ...selected.opsMeta, domainRegistrar: e.target.value },
                      })
                    }
                    placeholder="e.g. Namecheap / Cloudflare"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Domain Registered Date
                  </label>
                  <input
                    type="date"
                    value={selected.opsMeta.domainRegisteredDate ?? ""}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        opsMeta: { ...selected.opsMeta, domainRegisteredDate: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-emerald-300">
                    Domain Expiry / Renewal Date
                  </label>
                  <input
                    type="date"
                    value={selected.opsMeta.domainExpiryDate ?? ""}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        opsMeta: { ...selected.opsMeta, domainExpiryDate: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-emerald-500/30 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Hosting / VPS Provider
                  </label>
                  <input
                    type="text"
                    value={selected.opsMeta.hostingProvider ?? ""}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        opsMeta: { ...selected.opsMeta, hostingProvider: e.target.value },
                      })
                    }
                    placeholder="e.g. Hetzner VPS / DigitalOcean"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Hosting Purchased Date
                  </label>
                  <input
                    type="date"
                    value={selected.opsMeta.hostingPurchasedDate ?? ""}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        opsMeta: { ...selected.opsMeta, hostingPurchasedDate: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-emerald-300">
                    Hosting Expiry / Renewal Date
                  </label>
                  <input
                    type="date"
                    value={selected.opsMeta.hostingExpiryDate ?? ""}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        opsMeta: { ...selected.opsMeta, hostingExpiryDate: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-emerald-500/30 bg-white/5 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Internal Renewal &amp; Account Notes
                </label>
                <textarea
                  rows={3}
                  value={selected.opsMeta.renewalNotes ?? ""}
                  onChange={(e) =>
                    setSelected({
                      ...selected,
                      opsMeta: { ...selected.opsMeta, renewalNotes: e.target.value },
                    })
                  }
                  placeholder="Account email, renewal cost, SLA notes, auto-renew status..."
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
          )}
        </form>
      )}
    </div>
  );
}
