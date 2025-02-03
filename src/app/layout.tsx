import type { Metadata } from "next";
import { Rubik } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";
import { ReactNode } from "react";
import LayoutWrapper from "@/components/LayoutWrapper";
import { SWRConfig } from 'swr';

const fetcher = async (url: string) => {
  'use server';
  const res = await fetch(url, {
    credentials: 'include'
  });
  return res.json();
};

const rubik = Rubik({
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ClipFast",
  description: "Create Viral Shorts, Reels or Tiktok Videos in Minutes",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={rubik.className}>
        <SWRConfig value={{ fetcher }}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            <LayoutWrapper>{children}</LayoutWrapper>
          </ThemeProvider>
        </SWRConfig>
      </body>
    </html>
  );
}
