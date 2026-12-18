import type { Metadata } from "next";
import { Inter, Space_Grotesk, Noto_Sans_Sinhala } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import "@/styles/globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const notoSansSinhala = Noto_Sans_Sinhala({
  subsets: ["sinhala"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sinhala",
  display: "swap",
});

import { SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Vardhel | Your Vision, Our Framework",
    template: "%s | Vardhel",
  },
  description:
    "AI-driven business growth systems, custom software engineering, flagship Loom platforms, and digital brand growth partner in Sri Lanka.",
  icons: {
    icon: "/SVG/iconlogo.svg",
  },
  verification: {
    google: "GbkwAucw1MV1X0QQISwcWCj0eGsFJnR_92C1hmcyqlM",
  },
  openGraph: {
    type: "website",
    siteName: "Vardhel",
    title: "Vardhel | Your Vision, Our Framework",
    description:
      "AI-driven business growth systems, custom software engineering, flagship Loom platforms, and digital brand growth partner in Sri Lanka.",
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: "Vardhel" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vardhel | Your Vision, Our Framework",
    description:
      "AI-driven business growth systems, custom software engineering, flagship Loom platforms, and digital brand growth partner in Sri Lanka.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${notoSansSinhala.variable}`}
    >
      <body className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased selection:bg-orange-600 selection:text-white">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
