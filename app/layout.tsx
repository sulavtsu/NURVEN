import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ChatSupport } from "@/components/chat-support";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "NUVREN — Engineering Tomorrow. Intelligence Beyond.",
    template: "%s | NUVREN",
  },
  description:
    "NUVREN is a Nepal-founded technology company building thoughtful software, intelligent systems, and exploratory technology for a changing world.",
  applicationName: "NUVREN",
  icons: {
    icon: "/nuvren-favicon.png",
    shortcut: "/nuvren-favicon.png",
    apple: "/nuvren-favicon.png",
  },
  openGraph: {
    type: "website",
    siteName: "NUVREN",
    title: "NUVREN — Engineering Tomorrow. Intelligence Beyond.",
    description: "Thoughtful technology. Intelligent systems. A longer view.",
  },
  twitter: {
    card: "summary_large_image",
    title: "NUVREN — Engineering Tomorrow. Intelligence Beyond.",
    description: "Thoughtful technology. Intelligent systems. A longer view.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0b1018",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:bg-pearl focus:p-3 focus:text-obsidian">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main-content">{children}</main>
        <SiteFooter />
        <ChatSupport />
      </body>
    </html>
  );
}
