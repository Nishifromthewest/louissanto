import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { BagProvider } from "@/lib/bag/BagProvider";
import { BagPanel } from "@/components/bag/BagPanel";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { HideOnAdmin } from "@/components/site/HideOnAdmin";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Louissanto", template: "%s · Louissanto" },
  description: "Urban, simple, archive streetwear.",
  metadataBase: new URL("https://louissanto.com"),
};

export const viewport: Viewport = {
  themeColor: "#f4f3ef",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="min-h-svh">
        <BagProvider>
          <HideOnAdmin>
            <SiteHeader />
          </HideOnAdmin>
          {children}
          <HideOnAdmin>
            <SiteFooter />
            <BagPanel />
          </HideOnAdmin>
        </BagProvider>
      </body>
    </html>
  );
}
