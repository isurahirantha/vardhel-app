import type { Metadata } from "next";
import { getAboutCompanyData } from "@/server/services/public-content.service";
import { buildPageMetadata } from "@/lib/seo";
import { Link } from "@/i18n/navigation";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Compass,
  ShieldCheck,
  Target,
} from "lucide-react";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const validLocale = locale === "si" ? "si" : "en";
  return buildPageMetadata({
    locale: validLocale,
    path: "/about",
    title:
      validLocale === "si"
        ? "අප ගැන | Vardhel"
        : "About Vardhel | Beyond Digital Solutions. Built Around Business Growth.",
    description:
      validLocale === "si"
        ? "VARDHEL AI ව්‍යාපාරික වර්ධන පද්ධතිය, අපගේ දැක්ම, මෙහෙවර සහ ඩිජිටල් විශේෂඥ කණ්ඩායම."
        : "At VARDHEL in Colombo, Sri Lanka, we combine our AI-powered Business Growth Intelligence System, software engineering, and digital strategy to turn opportunities into measurable growth.",
  });
}

const CAPABILITIES_EN = [
  {
    title: "AI & Business Intelligence",
    description: "Turning business data and market insights into actionable intelligence.",
  },
  {
    title: "Business Research & SEO",
    description:
      "Understanding competitors, markets, customer behaviour and search opportunities.",
  },
  {
    title: "Strategic Growth Planning",
    description:
      "Developing tailored roadmaps based on business objectives and identified opportunities.",
  },
  {
    title: "Full-Stack Software Engineering",
    description:
      "Building custom software and digital platforms that solve real business challenges.",
  },
  {
    title: "Conversion-Focused UI/UX",
    description: "Designing intuitive digital experiences that turn visitors into customers.",
  },
  {
    title: "Digital Presence & Growth",
    description:
      "Developing and improving websites, social media channels and digital customer engagement.",
  },
  {
    title: "Workflow Automation",
    description:
      "Streamlining business processes through intelligent automation and integration.",
  },
  {
    title: "Cloud Infrastructure & Security",
    description: "Building secure, scalable and reliable technology foundations.",
  },
];

const AUDIENCES_EN = [
  "Startups and emerging businesses.",
  "Small and medium-sized enterprises (SMEs).",
  "Established businesses seeking digital transformation.",
  "Businesses looking to improve operational efficiency and customer engagement.",
];

const PROCESS_STEPS_EN = [
  {
    num: "01",
    title: "Understand",
    description:
      "We onboard your business to understand its goals, audience, market and resources.",
  },
  {
    num: "02",
    title: "Research",
    description:
      "We analyse competitors, market conditions, customer behaviour and emerging opportunities using available evidence.",
  },
  {
    num: "03",
    title: "Strategize",
    description:
      "We translate research insights into a tailored growth roadmap.",
  },
  {
    num: "04",
    title: "Monitor",
    description:
      "We continuously track relevant performance indicators, evaluate progress and identify new opportunities.",
  },
  {
    num: "05",
    title: "Execute & Improve",
    description:
      "We execute strategies through software, websites and digital channels, continuously improving based on performance insights.",
  },
];

const CORE_VALUES_EN = [
  {
    id: "val-01",
    codeNumber: "01",
    title: "Excellence in Execution",
    motto: "We believe meaningful results come from doing things right.",
    bullets: [
      "Clean, maintainable and reliable engineering.",
      "Attention to quality, performance and detail.",
      "Continuous improvement in everything we deliver.",
    ],
  },
  {
    id: "val-02",
    codeNumber: "02",
    title: "Client Success First",
    motto: "Your progress defines our success.",
    bullets: [
      "Understanding business needs before proposing solutions.",
      "Building long-term, collaborative partnerships.",
      "Transparent communication and accountability.",
    ],
  },
  {
    id: "val-03",
    codeNumber: "03",
    title: "Intelligence with Purpose",
    motto: "Better decisions begin with better understanding.",
    bullets: [
      "Evidence-based research and strategic thinking.",
      "Practical application of AI and emerging technologies.",
      "Turning insights into meaningful business actions.",
    ],
  },
  {
    id: "val-04",
    codeNumber: "04",
    title: "Ownership & Accountability",
    motto: "We take responsibility for the outcomes we pursue.",
    bullets: [
      "End-to-end ownership of our work.",
      "Proactive problem-solving.",
      "Commitment to delivering what we promise.",
    ],
  },
  {
    id: "val-05",
    codeNumber: "05",
    title: "Human-Centric Innovation",
    motto: "Technology should empower people and businesses.",
    bullets: [
      "Designing around real human needs.",
      "Responsible and ethical AI implementation.",
      "Building accessible and practical solutions.",
    ],
  },
];

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const validLocale = locale === "si" ? "si" : "en";
  const isSi = validLocale === "si";
  const data = await getAboutCompanyData(validLocale);

  const coreValues = isSi && data.values.length > 0 ? data.values : CORE_VALUES_EN;

  return (
    <div className="flex flex-col">
      {/* BAND 1: STORY + VISION & MISSION (Warm Stone) */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] py-12 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[560px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Top Story */}
          <div className="max-w-4xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              VARDHEL &bull; COLOMBO, SRI LANKA
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.12] [text-wrap:balance]">
              {data.about.title || "Beyond Digital Solutions. Built Around Business Growth."}
            </h1>

            <div
              className="space-y-3.5 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)] [&_strong]:font-semibold [&_strong]:text-[var(--text-primary)]"
              dangerouslySetInnerHTML={{ __html: data.about.bodyHtml }}
            />
          </div>

          {/* Vision & Mission Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="glass-card rounded-2xl p-6 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                  <Compass className="h-4 w-4" />
                </span>
                <h2 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
                  {data.vision.title || "Our Vision"}
                </h2>
              </div>
              <div
                className="text-sm leading-relaxed text-[var(--text-secondary)]"
                dangerouslySetInnerHTML={{ __html: data.vision.bodyHtml }}
              />
            </div>

            <div className="glass-card rounded-2xl p-6 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                  <Target className="h-4 w-4" />
                </span>
                <h2 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
                  {data.mission.title || "Our Mission"}
                </h2>
              </div>
              <div
                className="text-sm leading-relaxed text-[var(--text-secondary)]"
                dangerouslySetInnerHTML={{ __html: data.mission.bodyHtml }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* BAND 2: OUR CAPABILITIES + IP OWNERSHIP ASSURANCE (Deep Obsidian Band) */}
      <section className="keep-white relative overflow-hidden bg-gradient-to-br from-[#0e192c] via-[#111827] to-[#09090b] py-12 lg:py-16 text-[#ffffff]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-0 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl space-y-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#6ee7b7]">
              {isSi ? "අපගේ හැකියාවන්" : "Our Capabilities"}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight !text-[#ffffff]">
              {isSi
                ? "ඒකාබද්ධ ව්‍යාපාරික බුද්ධි සහ තාක්ෂණික හැකියාවන්"
                : "Integrated Business Intelligence & Technology Capabilities"}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#cbd5e1]">
              {isSi
                ? "ව්‍යාපාරික බුද්ධිය, උපායමාර්ගික විශේෂඥතාව සහ තාක්ෂණික හැකියාවන් එක් කරමින් අපි ව්‍යාපාරවලට අවස්ථා හඳුනාගැනීමට සහ අඛණ්ඩව දියුණු වීමට උපකාර කරමු."
                : "We bring together business intelligence, strategic expertise and technical capabilities to help businesses identify opportunities, implement solutions and continuously improve."}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CAPABILITIES_EN.map((cap) => (
              <div
                key={cap.title}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 space-y-2 transition-colors hover:border-emerald-400/35"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#34d399]" />
                  <h3 className="text-sm font-bold !text-[#ffffff]">{cap.title}</h3>
                </div>
                <p className="text-xs leading-relaxed text-[#cbd5e1]">{cap.description}</p>
              </div>
            ))}
          </div>

          {/* Commercial Trust Statement: Separated from Capabilities */}
          <div className="flex flex-col gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/[0.08] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-[#6ee7b7]">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div className="space-y-0.5">
                <h3 className="text-sm sm:text-base font-bold !text-[#ffffff]">
                  {isSi
                    ? "ඔබේ බුද්ධිමය දේපල. ඔබේ අයිතිය."
                    : "Your Intellectual Property. Your Ownership."}
                </h3>
                <p className="text-xs sm:text-sm text-[#cbd5e1]">
                  {isSi
                    ? "එකඟ වූ ගිවිසුම් කොන්දේසිවලට යටත්ව, ඔබ වෙනුවෙන් නිර්මාණය කරන ලද මෘදුකාංග සහ බුද්ධිමය දේපලවල සම්පූර්ණ අයිතිය ඔබ සතුය."
                    : "Clients retain ownership of their custom-developed intellectual property, subject to agreed contractual terms."}
                </p>
              </div>
            </div>
            <span className="shrink-0 self-start sm:self-center rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#6ee7b7]">
              100% Client IP
            </span>
          </div>
        </div>
      </section>

      {/* BAND 3: WHO WE WORK WITH (Pure White Surface) */}
      <section className="bg-[var(--bg-surface)] py-12 lg:py-14">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="max-w-2xl space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              {isSi ? "අප සේවය කරන ව්‍යාපාර" : "Who We Work With"}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              {isSi
                ? "වර්ධනය සඳහා සූදානම් ව්‍යාපාර සමඟ අපි එක්ව වැඩ කරමු."
                : "Built for Businesses Ready to Grow."}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {isSi
                ? "මෙහෙයුම් ශක්තිමත් කිරීමට, ඩිජිටල් පැවැත්ම වැඩිදියුණු කිරීමට සහ නව වර්ධන අවස්ථා සොයා ගැනීමට බලාපොරොත්තු වන ව්‍යාපාර සමඟ අපි හවුල් වෙමු."
                : "We partner with businesses looking to strengthen their operations, improve their digital presence and pursue new growth opportunities."}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCES_EN.map((item) => (
              <div
                key={item}
                className="glass-card flex items-start gap-3 rounded-2xl p-4 sm:p-5"
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                  <Building2 className="h-4 w-4" />
                </span>
                <p className="text-xs sm:text-sm font-semibold leading-snug text-[var(--text-primary)]">
                  {item}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BAND 4: HOW WE WORK (Warm Stone 5-Step Process) */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] py-12 lg:py-16">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              {isSi ? "අප වැඩ කරන ආකාරය" : "How We Work"}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              {isSi
                ? "ව්‍යාපාරික අවබෝධයේ සිට අඛණ්ඩ වර්ධනය දක්වා."
                : "From Business Understanding to Continuous Growth."}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {PROCESS_STEPS_EN.map((step) => (
              <div
                key={step.num}
                className="glass-card rounded-2xl p-5 space-y-2 flex flex-col"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    {step.num}
                  </span>
                  <span className="h-px flex-1 bg-[var(--border-subtle)]" />
                </div>
                <h3 className="text-base font-bold tracking-tight text-[var(--text-primary)]">
                  {step.title}
                </h3>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BAND 5: OUR CORE VALUES + PARTNER CTA (Pure White Surface) */}
      <section className="bg-[var(--bg-surface)] py-12 lg:py-16">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
                {isSi ? "අපගේ ප්‍රතිපත්ති" : "Our Principles"}
              </span>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                {isSi ? "අපගේ මූලික වටිනාකම්" : "Our Core Values"}
              </h2>
            </div>
            <p className="max-w-md text-xs sm:text-sm text-[var(--text-secondary)]">
              {isSi
                ? "අප සිතන, නිර්මාණය කරන සහ අපගේ හවුල්කරුවන් සමඟ වැඩ කරන ආකාරයට මඟපෙන්වන ප්‍රතිපත්ති."
                : "The principles that guide how we think, build and work with our partners."}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {coreValues.map((val) => (
              <div
                key={val.id}
                className="glass-card glass-card-hover rounded-2xl p-6 space-y-2 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold tracking-tight text-[var(--text-primary)]">
                      {val.title}
                    </h3>
                    <span className="font-mono text-sm font-bold text-emerald-600/50 dark:text-emerald-400/50">
                      {val.codeNumber}
                    </span>
                  </div>
                  {val.motto && (
                    <p className="text-xs italic text-emerald-700 dark:text-emerald-400">
                      {val.motto}
                    </p>
                  )}
                  {val.bullets.length > 0 && (
                    <ul className="space-y-1.5 pt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {val.bullets.map((b, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-0.5 text-emerald-600 dark:text-emerald-400">
                            ▸
                          </span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}

            {/* 6th Card: Balanced Obsidian Partnership CTA */}
            <div className="keep-white relative overflow-hidden rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-[#0e192c] via-[#111827] to-[#09090b] p-6 text-[#ffffff] shadow-lg flex flex-col justify-between gap-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-10 -right-10 h-36 w-36 rounded-full bg-emerald-500/15"
              />
              <div className="relative z-10 space-y-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#6ee7b7]">
                  {isSi ? "VARDHEL සමඟ එක්වන්න" : "Partner With VARDHEL"}
                </span>
                <h3 className="text-xl font-bold tracking-tight !text-[#ffffff]">
                  {isSi
                    ? "ඔබේ ව්‍යාපාරයට තවත් වර්ධනය වීමට ඉඩ ඇත."
                    : "Your Business Has More Room to Grow."}
                </h3>
                <p className="text-xs leading-relaxed text-[#cbd5e1]">
                  {isSi
                    ? "සෑම ව්‍යාපාරයකටම සොයා ගැනීමට බලා සිටින අවස්ථා තිබේ. ඔබේ ව්‍යාපාරය තේරුම් ගෙන ඉදිරියට යාමට නිවැරදි හැකියාවන් ගොඩනගමු."
                    : "Every business has opportunities waiting to be discovered. Let's understand your business, identify those opportunities and build the right capabilities to move forward."}
                </p>
                <p className="pt-1 text-xs font-semibold text-[#6ee7b7]">
                  {isSi ? "බුද්ධිමය ව්‍යාපාර වර්ධනය." : "Intelligence-Led Business Growth."}
                </p>
              </div>
              <div className="relative z-10 flex flex-wrap gap-2.5">
                <Link
                  href="/contact"
                  className="keep-white inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors"
                >
                  <span>{isSi ? "සම්බන්ධ වන්න" : "Start a Conversation"}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-[#e2e8f0] hover:border-emerald-400/40 hover:text-[#6ee7b7] transition-colors"
                >
                  <span>{isSi ? "නිෂ්පාදන බලන්න" : "Explore Our Products"}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
