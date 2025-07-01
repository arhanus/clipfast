import type { Metadata } from "next";
import { Rubik } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";
import { ReactNode } from "react";
import LayoutWrapper from "@/components/LayoutWrapper";
import { SWRConfig } from 'swr';
import { siteConfig } from '@/lib/metadata'
import { SpeedInsights } from "@vercel/speed-insights/next"
import { Toaster } from "sonner";
const fetcher = async (url: string) => {
  'use server';
  const res = await fetch(url, {
    credentials: 'include'
  });
  return res.json();
};

const rubik = Rubik({
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  authors: [
    {
      name: "ClipFast",
      url: siteConfig.url,
    },
  ],
  creator: "ClipFast",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: siteConfig.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
    creator: "@clipfastai",
  },
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  manifest: `${siteConfig.url}/site.webmanifest`,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={rubik.className}>
        <SWRConfig value={{ fetcher }}>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <LayoutWrapper>
              {children}
              <Toaster/>
              <SpeedInsights />
            </LayoutWrapper>
          </ThemeProvider>
        </SWRConfig>
      </body>
    </html>
  );
}
