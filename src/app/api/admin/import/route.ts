import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Prisma, ProductStatus, ProjectType } from "@prisma/client";
import { getAdminSession } from "@/lib/auth/session";
import { writeAuditLog } from "@/lib/auth/audit";
import { prisma } from "@/lib/db";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

interface ImportSummary {
  uiStrings: number;
  siteSettings: number;
  homeSections: number;
  serviceCategories: number;
  services: number;
  productCategories: number;
  products: number;
  projects: number;
  faqs: number;
  pagesContent: number;
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rawText = await req.text();
    if (rawText.length > MAX_BYTES) {
      return NextResponse.json(
        { error: "Backup file exceeds 10 MB limit." },
        { status: 413 }
      );
    }

    let parsed: { version?: string; data?: Record<string, unknown[]> };
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON file. Please upload a valid Vardhel content backup." },
        { status: 400 }
      );
    }

    if (!parsed || typeof parsed !== "object" || !parsed.data || typeof parsed.data !== "object") {
      return NextResponse.json(
        { error: "Missing 'data' object. Please upload a JSON file exported from /admin/backup." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const summary: ImportSummary = {
      uiStrings: 0,
      siteSettings: 0,
      homeSections: 0,
      serviceCategories: 0,
      services: 0,
      productCategories: 0,
      products: 0,
      projects: 0,
      faqs: 0,
      pagesContent: 0,
    };

    // 1. UI Strings (updates value + defaultVal so local copy syncs to prod)
    if (Array.isArray(d.uiStrings)) {
      for (const item of d.uiStrings as Array<{
        key: string;
        locale: string;
        value: string;
        defaultVal?: string | null;
        group?: string;
        description?: string | null;
        needsReview?: boolean;
      }>) {
        if (!item.key || !item.locale || typeof item.value !== "string") continue;
        await prisma.uiString.upsert({
          where: { key_locale: { key: item.key, locale: item.locale } },
          update: {
            value: item.value,
            defaultVal: item.defaultVal ?? undefined,
            group: item.group ?? "general",
            description: item.description ?? null,
            needsReview: Boolean(item.needsReview),
          },
          create: {
            key: item.key,
            locale: item.locale,
            value: item.value,
            defaultVal: item.defaultVal ?? item.value,
            group: item.group ?? "general",
            description: item.description ?? null,
            needsReview: Boolean(item.needsReview),
          },
        });
        summary.uiStrings++;
      }
    }

    // 2. Site Settings + Translations
    if (Array.isArray(d.siteSettings)) {
      for (const item of d.siteSettings as Array<{
        key: string;
        group?: string;
        valueJson: Prisma.InputJsonValue;
        translations?: Array<{ locale: string; value: string; needsReview?: boolean }>;
      }>) {
        if (!item.key) continue;
        await prisma.siteSetting.upsert({
          where: { key: item.key },
          update: {
            group: item.group ?? "general",
            valueJson: item.valueJson ?? {},
          },
          create: {
            key: item.key,
            group: item.group ?? "general",
            valueJson: item.valueJson ?? {},
          },
        });
        if (Array.isArray(item.translations)) {
          for (const tr of item.translations) {
            if (!tr.locale || typeof tr.value !== "string") continue;
            await prisma.siteSettingTranslation.upsert({
              where: { settingKey_locale: { settingKey: item.key, locale: tr.locale } },
              update: { value: tr.value, needsReview: Boolean(tr.needsReview) },
              create: {
                settingKey: item.key,
                locale: tr.locale,
                value: tr.value,
                needsReview: Boolean(tr.needsReview),
              },
            });
          }
        }
        summary.siteSettings++;
      }
    }

    // 3. Home Sections + Translations
    if (Array.isArray(d.homeSections)) {
      for (const item of d.homeSections as Array<{
        key: string;
        configJson?: Prisma.InputJsonValue | null;
        sortOrder?: number;
        isVisible?: boolean;
        translations?: Array<{
          locale: string;
          title: string;
          subtitle?: string | null;
          ctaPrimary?: string | null;
          ctaSecondary?: string | null;
          needsReview?: boolean;
        }>;
      }>) {
        if (!item.key) continue;
        const sec = await prisma.homeSection.upsert({
          where: { key: item.key },
          update: {
            configJson: item.configJson ?? Prisma.JsonNull,
            sortOrder: item.sortOrder ?? 0,
            isVisible: item.isVisible !== false,
          },
          create: {
            key: item.key,
            configJson: item.configJson ?? Prisma.JsonNull,
            sortOrder: item.sortOrder ?? 0,
            isVisible: item.isVisible !== false,
          },
        });
        if (Array.isArray(item.translations)) {
          for (const tr of item.translations) {
            if (!tr.locale) continue;
            await prisma.homeSectionTranslation.upsert({
              where: { homeSectionId_locale: { homeSectionId: sec.id, locale: tr.locale } },
              update: {
                title: tr.title ?? "",
                subtitle: tr.subtitle ?? null,
                ctaPrimary: tr.ctaPrimary ?? null,
                ctaSecondary: tr.ctaSecondary ?? null,
                needsReview: Boolean(tr.needsReview),
              },
              create: {
                homeSectionId: sec.id,
                locale: tr.locale,
                title: tr.title ?? "",
                subtitle: tr.subtitle ?? null,
                ctaPrimary: tr.ctaPrimary ?? null,
                ctaSecondary: tr.ctaSecondary ?? null,
                needsReview: Boolean(tr.needsReview),
              },
            });
          }
        }
        summary.homeSections++;
      }
    }

    // 4. Service Categories + Translations
    const serviceCatMap = new Map<string, string>();
    if (Array.isArray(d.serviceCategories)) {
      for (const item of d.serviceCategories as Array<{
        id?: string;
        slug: string;
        icon?: string | null;
        sortOrder?: number;
        isPublished?: boolean;
        translations?: Array<{ locale: string; name: string; description?: string | null; needsReview?: boolean }>;
      }>) {
        if (!item.slug) continue;
        const cat = await prisma.serviceCategory.upsert({
          where: { slug: item.slug },
          update: {
            icon: item.icon ?? null,
            sortOrder: item.sortOrder ?? 0,
            isPublished: item.isPublished !== false,
          },
          create: {
            slug: item.slug,
            icon: item.icon ?? null,
            sortOrder: item.sortOrder ?? 0,
            isPublished: item.isPublished !== false,
          },
        });
        if (item.id) serviceCatMap.set(item.id, cat.id);
        if (Array.isArray(item.translations)) {
          for (const tr of item.translations) {
            if (!tr.locale) continue;
            await prisma.serviceCategoryTranslation.upsert({
              where: { categoryId_locale: { categoryId: cat.id, locale: tr.locale } },
              update: {
                name: tr.name ?? "",
                description: tr.description ?? null,
                needsReview: Boolean(tr.needsReview),
              },
              create: {
                categoryId: cat.id,
                locale: tr.locale,
                name: tr.name ?? "",
                description: tr.description ?? null,
                needsReview: Boolean(tr.needsReview),
              },
            });
          }
        }
        summary.serviceCategories++;
      }
    }

    // 5. Services + Translations
    if (Array.isArray(d.services)) {
      const fallbackCat = await prisma.serviceCategory.findFirst({ select: { id: true } });
      for (const item of d.services as Array<{
        slug: string;
        categoryId?: string | null;
        icon?: string | null;
        sortOrder?: number;
        isFeatured?: boolean;
        isPublished?: boolean;
        translations?: Array<{
          locale: string;
          title: string;
          shortDescription?: string | null;
          longDescription?: string | null;
          featuresJson?: Prisma.InputJsonValue | null;
          processStepsJson?: Prisma.InputJsonValue | null;
          seoTitle?: string | null;
          seoDescription?: string | null;
          needsReview?: boolean;
        }>;
      }>) {
        if (!item.slug) continue;
        const mappedCatId =
          (item.categoryId ? serviceCatMap.get(item.categoryId) : undefined) ?? fallbackCat?.id;
        if (!mappedCatId) continue;

        const svc = await prisma.service.upsert({
          where: { slug: item.slug },
          update: {
            categoryId: mappedCatId,
            icon: item.icon ?? null,
            sortOrder: item.sortOrder ?? 0,
            isFeatured: Boolean(item.isFeatured),
            isPublished: item.isPublished !== false,
          },
          create: {
            slug: item.slug,
            categoryId: mappedCatId,
            icon: item.icon ?? null,
            sortOrder: item.sortOrder ?? 0,
            isFeatured: Boolean(item.isFeatured),
            isPublished: item.isPublished !== false,
          },
        });
        if (Array.isArray(item.translations)) {
          for (const tr of item.translations) {
            if (!tr.locale) continue;
            await prisma.serviceTranslation.upsert({
              where: { serviceId_locale: { serviceId: svc.id, locale: tr.locale } },
              update: {
                title: tr.title ?? "",
                shortDescription: tr.shortDescription ?? "",
                longDescription: tr.longDescription ?? "",
                featuresJson: tr.featuresJson ?? [],
                processStepsJson: tr.processStepsJson ?? Prisma.JsonNull,
                seoTitle: tr.seoTitle ?? null,
                seoDescription: tr.seoDescription ?? null,
                needsReview: Boolean(tr.needsReview),
              },
              create: {
                serviceId: svc.id,
                locale: tr.locale,
                title: tr.title ?? "",
                shortDescription: tr.shortDescription ?? "",
                longDescription: tr.longDescription ?? "",
                featuresJson: tr.featuresJson ?? [],
                processStepsJson: tr.processStepsJson ?? Prisma.JsonNull,
                seoTitle: tr.seoTitle ?? null,
                seoDescription: tr.seoDescription ?? null,
                needsReview: Boolean(tr.needsReview),
              },
            });
          }
        }
        summary.services++;
      }
    }

    // 6. Product Categories + Translations
    const productCatMap = new Map<string, string>();
    if (Array.isArray(d.productCategories)) {
      for (const item of d.productCategories as Array<{
        id?: string;
        slug: string;
        sortOrder?: number;
        translations?: Array<{ locale: string; name: string; description?: string | null; needsReview?: boolean }>;
      }>) {
        if (!item.slug) continue;
        const cat = await prisma.productCategory.upsert({
          where: { slug: item.slug },
          update: { sortOrder: item.sortOrder ?? 0 },
          create: { slug: item.slug, sortOrder: item.sortOrder ?? 0 },
        });
        if (item.id) productCatMap.set(item.id, cat.id);
        if (Array.isArray(item.translations)) {
          for (const tr of item.translations) {
            if (!tr.locale) continue;
            await prisma.productCategoryTranslation.upsert({
              where: { categoryId_locale: { categoryId: cat.id, locale: tr.locale } },
              update: {
                name: tr.name ?? "",
                description: tr.description ?? null,
                needsReview: Boolean(tr.needsReview),
              },
              create: {
                categoryId: cat.id,
                locale: tr.locale,
                name: tr.name ?? "",
                description: tr.description ?? null,
                needsReview: Boolean(tr.needsReview),
              },
            });
          }
        }
        summary.productCategories++;
      }
    }

    // 7. Products + Translations
    if (Array.isArray(d.products)) {
      for (const item of d.products as Array<{
        slug: string;
        categoryId?: string | null;
        status?: ProductStatus;
        techStackJson?: Prisma.InputJsonValue | null;
        isFeatured?: boolean;
        isPublished?: boolean;
        sortOrder?: number;
        translations?: Array<{
          locale: string;
          name: string;
          tagline?: string | null;
          shortDescription?: string | null;
          longDescription?: string | null;
          targetAudience?: string | null;
          seoTitle?: string | null;
          seoDescription?: string | null;
          needsReview?: boolean;
        }>;
      }>) {
        if (!item.slug) continue;
        const mappedCatId = item.categoryId ? productCatMap.get(item.categoryId) ?? null : null;
        const prod = await prisma.product.upsert({
          where: { slug: item.slug },
          update: {
            categoryId: mappedCatId ?? undefined,
            status: item.status ?? ProductStatus.LIVE,
            techStackJson: item.techStackJson ?? Prisma.JsonNull,
            isFeatured: Boolean(item.isFeatured),
            isPublished: item.isPublished !== false,
            sortOrder: item.sortOrder ?? 0,
          },
          create: {
            slug: item.slug,
            categoryId: mappedCatId,
            status: item.status ?? ProductStatus.LIVE,
            techStackJson: item.techStackJson ?? Prisma.JsonNull,
            isFeatured: Boolean(item.isFeatured),
            isPublished: item.isPublished !== false,
            sortOrder: item.sortOrder ?? 0,
          },
        });
        if (Array.isArray(item.translations)) {
          for (const tr of item.translations) {
            if (!tr.locale) continue;
            await prisma.productTranslation.upsert({
              where: { productId_locale: { productId: prod.id, locale: tr.locale } },
              update: {
                name: tr.name ?? "",
                tagline: tr.tagline ?? "",
                shortDescription: tr.shortDescription ?? "",
                longDescription: tr.longDescription ?? "",
                targetAudience: tr.targetAudience ?? null,
                seoTitle: tr.seoTitle ?? null,
                seoDescription: tr.seoDescription ?? null,
                needsReview: Boolean(tr.needsReview),
              },
              create: {
                productId: prod.id,
                locale: tr.locale,
                name: tr.name ?? "",
                tagline: tr.tagline ?? "",
                shortDescription: tr.shortDescription ?? "",
                longDescription: tr.longDescription ?? "",
                targetAudience: tr.targetAudience ?? null,
                seoTitle: tr.seoTitle ?? null,
                seoDescription: tr.seoDescription ?? null,
                needsReview: Boolean(tr.needsReview),
              },
            });
          }
        }
        summary.products++;
      }
    }

    // 8. Projects + Translations
    if (Array.isArray(d.projects)) {
      for (const item of d.projects as Array<{
        slug: string;
        projectType?: ProjectType;
        techStackJson?: Prisma.InputJsonValue | null;
        isFeatured?: boolean;
        isPublished?: boolean;
        sortOrder?: number;
        translations?: Array<{
          locale: string;
          title: string;
          clientName?: string | null;
          industry?: string | null;
          summary?: string | null;
          challenge?: string | null;
          solution?: string | null;
          result?: string | null;
          seoTitle?: string | null;
          seoDescription?: string | null;
          needsReview?: boolean;
        }>;
      }>) {
        if (!item.slug) continue;
        const proj = await prisma.project.upsert({
          where: { slug: item.slug },
          update: {
            projectType: item.projectType ?? ProjectType.CLIENT_PROJECT,
            techStackJson: item.techStackJson ?? Prisma.JsonNull,
            isFeatured: Boolean(item.isFeatured),
            isPublished: item.isPublished !== false,
            sortOrder: item.sortOrder ?? 0,
          },
          create: {
            slug: item.slug,
            projectType: item.projectType ?? ProjectType.CLIENT_PROJECT,
            techStackJson: item.techStackJson ?? Prisma.JsonNull,
            isFeatured: Boolean(item.isFeatured),
            isPublished: item.isPublished !== false,
            sortOrder: item.sortOrder ?? 0,
          },
        });
        if (Array.isArray(item.translations)) {
          for (const tr of item.translations) {
            if (!tr.locale) continue;
            await prisma.projectTranslation.upsert({
              where: { projectId_locale: { projectId: proj.id, locale: tr.locale } },
              update: {
                title: tr.title ?? "",
                clientName: tr.clientName ?? null,
                industry: tr.industry ?? null,
                summary: tr.summary ?? "",
                challenge: tr.challenge ?? null,
                solution: tr.solution ?? null,
                result: tr.result ?? null,
                seoTitle: tr.seoTitle ?? null,
                seoDescription: tr.seoDescription ?? null,
                needsReview: Boolean(tr.needsReview),
              },
              create: {
                projectId: proj.id,
                locale: tr.locale,
                title: tr.title ?? "",
                clientName: tr.clientName ?? null,
                industry: tr.industry ?? null,
                summary: tr.summary ?? "",
                challenge: tr.challenge ?? null,
                solution: tr.solution ?? null,
                result: tr.result ?? null,
                seoTitle: tr.seoTitle ?? null,
                seoDescription: tr.seoDescription ?? null,
                needsReview: Boolean(tr.needsReview),
              },
            });
          }
        }
        summary.projects++;
      }
    }

    // 9. CMS Pages Content + Translations
    if (Array.isArray(d.pagesContent)) {
      for (const item of d.pagesContent as Array<{
        slug: string;
        pageGroup?: string;
        isPublished?: boolean;
        translations?: Array<{
          locale: string;
          title: string;
          subtitle?: string | null;
          body?: string | null;
          seoTitle?: string | null;
          seoDescription?: string | null;
          needsReview?: boolean;
        }>;
      }>) {
        if (!item.slug) continue;
        const page = await prisma.pageContent.upsert({
          where: { slug: item.slug },
          update: {
            pageGroup: item.pageGroup ?? "general",
            isPublished: item.isPublished !== false,
          },
          create: {
            slug: item.slug,
            pageGroup: item.pageGroup ?? "general",
            isPublished: item.isPublished !== false,
          },
        });
        if (Array.isArray(item.translations)) {
          for (const tr of item.translations) {
            if (!tr.locale) continue;
            await prisma.pageContentTranslation.upsert({
              where: { pageId_locale: { pageId: page.id, locale: tr.locale } },
              update: {
                title: tr.title ?? "",
                subtitle: tr.subtitle ?? null,
                body: tr.body ?? "",
                seoTitle: tr.seoTitle ?? null,
                seoDescription: tr.seoDescription ?? null,
                needsReview: Boolean(tr.needsReview),
              },
              create: {
                pageId: page.id,
                locale: tr.locale,
                title: tr.title ?? "",
                subtitle: tr.subtitle ?? null,
                body: tr.body ?? "",
                seoTitle: tr.seoTitle ?? null,
                seoDescription: tr.seoDescription ?? null,
                needsReview: Boolean(tr.needsReview),
              },
            });
          }
        }
        summary.pagesContent++;
      }
    }

    // 10. FAQs + Translations (replace active set so mismatched local/prod CUIDs don't duplicate)
    if (Array.isArray(d.faqs) && d.faqs.length > 0) {
      const importedFaqIds: string[] = [];
      for (const item of d.faqs as Array<{
        id?: string;
        group?: string;
        sortOrder?: number;
        isPublished?: boolean;
        translations?: Array<{
          locale: string;
          question: string;
          answer: string;
          needsReview?: boolean;
        }>;
      }>) {
        if (!item.id) continue;
        importedFaqIds.push(item.id);
        const faq = await prisma.faq.upsert({
          where: { id: item.id },
          update: {
            group: item.group ?? "general",
            sortOrder: item.sortOrder ?? 0,
            isPublished: item.isPublished !== false,
            deletedAt: null,
          },
          create: {
            id: item.id,
            group: item.group ?? "general",
            sortOrder: item.sortOrder ?? 0,
            isPublished: item.isPublished !== false,
          },
        });
        if (Array.isArray(item.translations)) {
          for (const tr of item.translations) {
            if (!tr.locale || !tr.question) continue;
            await prisma.faqTranslation.upsert({
              where: { faqId_locale: { faqId: faq.id, locale: tr.locale } },
              update: {
                question: tr.question,
                answer: tr.answer ?? "",
                needsReview: Boolean(tr.needsReview),
              },
              create: {
                faqId: faq.id,
                locale: tr.locale,
                question: tr.question,
                answer: tr.answer ?? "",
                needsReview: Boolean(tr.needsReview),
              },
            });
          }
        }
        summary.faqs++;
      }

      if (importedFaqIds.length > 0) {
        await prisma.faq.updateMany({
          where: { id: { notIn: importedFaqIds }, deletedAt: null },
          data: { isPublished: false, deletedAt: new Date() },
        });
      }
    }

    await writeAuditLog({
      adminId: session.adminId,
      action: "CONTENT_BACKUP_IMPORTED",
      entity: "system",
    });

    // Immediately refresh all cached public pages
    revalidatePath("/", "layout");

    return NextResponse.json({ ok: true, summary }, { status: 200 });
  } catch (err) {
    console.error("Content import failed:", err);
    return NextResponse.json(
      { error: "Failed to import content backup. Check server logs for details." },
      { status: 500 }
    );
  }
}
