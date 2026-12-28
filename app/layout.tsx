import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { getProfile } from "@/lib/content";
import { env } from "@/lib/env";
import { themeScript } from "@/lib/theme";
import "./globals.css";

const heading = localFont({ src: "./fonts/SpaceGrotesk-Variable.woff2", variable: "--font-heading", weight: "300 700" });
const body = localFont({ src: "./fonts/Inter-Variable.woff2", variable: "--font-body", weight: "100 900" });
const mono = localFont({ src: "./fonts/JetBrainsMono-Variable.woff2", variable: "--font-mono", weight: "100 800" });

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  return {
    metadataBase: new URL(env.SITE_URL),
    title: { default: profile.metaTitle, template: `%s | ${profile.shortName}` },
    description: profile.metaDescription,
    openGraph: { type: "website", siteName: profile.shortName, title: profile.metaTitle, description: profile.metaDescription },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0d10" },
    { media: "(prefers-color-scheme: light)", color: "#f4f6f9" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="dark" data-scroll-behavior="smooth" className={`${heading.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip-link dp-button dp-button--primary control" href="#main">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
