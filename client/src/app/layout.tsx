import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import { SiteHeader } from "@/components/layout/site-header";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"] });
const body = Instrument_Sans({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ScoreToSavings",
  description: "See what your credit score costs you in rupees, and what to do about it.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <SiteHeader />
        <main className="flex-1 pb-16">{children}</main>
        <footer className="border-t bg-card py-6 text-sm text-muted-foreground">
          <p className="wrap">A demo with sample data. Rates are illustrative and this is not financial advice.</p>
        </footer>
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
