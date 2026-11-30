import type { Metadata } from "next";

export const SITE_URL = (
  process.env.APP_URL || "https://www.vardhel.com"
).replace(/\/$/, "");

export const DEFAULT_OG_IMAGE = "/og-image.png";

export function buildPageMetadata({
  locale,
  path = "",
  title,
  description,
  image = DEFAULT_OG_IMAGE,
  noIndex = false,
}: {
  locale: "en" | "si";
  path?: string;
  title: string;
  description: string;
  image?: string;
  noIndex?: boolean;
}): Metadata {
  const normalizedPath = path ? (path.startsWith("/") ? path : `/${path}`) : "";
  const canonicalUrl = `${SITE_URL}/${locale}${normalizedPath}`;
  const enUrl = `${SITE_URL}/en${normalizedPath}`;
  const siUrl = `${SITE_URL}/si${normalizedPath}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: enUrl,
        si: siUrl,
        "x-default": enUrl,
      },
    },
    openGraph: {
      type: "website",
      locale: locale === "si" ? "si_LK" : "en_US",
      url: canonicalUrl,
      siteName: "Vardhel",
      title,
      description,
      images: [
        {
          url: image || DEFAULT_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image || DEFAULT_OG_IMAGE],
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}

