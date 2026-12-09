import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getPublishedServiceCategories } from "@/server/services/public-content.service";
import { getGlobalSiteConfig } from "@/server/services/settings.service";
import { buildPageMetadata } from "@/lib/seo";
import { Link } from "@/i18n/navigation";
import { buildWhatsAppUrl } from "@/lib/utils";
import { CheckCircle2, MessageCircle, ArrowLeft } from "lucide-react";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const validLocale = locale === "si" ? "si" : "en";
  const categories = await getPublishedServiceCategories(validLocale);
  const service = categories.flatMap((c) => c.services).find((s) => s.slug === slug);
  return buildPageMetadata({
    locale: validLocale,
    path: `/services/${slug}`,
    title: service?.title || "Service",
    description:
      service?.shortDescription ||
      "Custom software engineering and digital growth service by Vardhel.",
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const validLocale = locale === "si" ? "si" : "en";

  const [categories, siteConfig, tCta] = await Promise.all([
    getPublishedServiceCategories(validLocale),
    getGlobalSiteConfig(validLocale),
    getTranslations({ locale: validLocale, namespace: "cta" }),
  ]);

  const allServices = categories.flatMap((c) => c.services);
  const service = allServices.find((s) => s.slug === slug);

  if (!service) {
    notFound();
  }

  const waHref = buildWhatsAppUrl(
    siteConfig.whatsappNumber,
    `Hi Vardhel, I'd like to discuss ${service.title}.`
  );

  return (
    <section className="relative overflow-hidden bg-[var(--bg-surface-elevated)] border-b border-[var(--border-subtle)] py-12 lg:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[560px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl"
      />
      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{validLocale === "si" ? "සියලුම සේවාවන්" : "Back to Services"}</span>
        </Link>

        <div className="space-y-3.5">
          <span className="inline-flex items-center rounded-full border border-emerald-600/25 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            {service.categoryName}
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--text-primary)]">
            {service.title}
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
            {service.shortDescription}
          </p>
        </div>

        {service.longDescriptionHtml && (
          <div
            className="glass-card rounded-3xl p-6 sm:p-8 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)] space-y-4 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[var(--text-primary)] [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-[var(--text-primary)] [&_strong]:text-[var(--text-primary)]"
            dangerouslySetInnerHTML={{ __html: service.longDescriptionHtml }}
          />
        )}

        {service.features.length > 0 && (
          <div className="glass-card rounded-3xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              {validLocale === "si" ? "ඇතුළත් විශේෂාංග" : "What Is Included"}
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {service.features.map((f, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 text-sm text-[var(--text-secondary)]"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3.5">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="keep-white inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-7 py-3.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 hover:opacity-95 transition-all"
          >
            <MessageCircle className="keep-white h-4 w-4" />
            <span className="keep-white">
              {tCta("enquire_now")} ({service.title})
            </span>
          </a>
          <Link
            href="/contact"
            className="glass-card inline-flex min-h-[48px] items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-[var(--text-primary)] hover:border-emerald-500/50 transition-all"
          >
            <span>{tCta("start_project")}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
