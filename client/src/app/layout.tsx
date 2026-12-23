import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { AppShell } from "@/components/layout/app-shell";
import { Toaster } from "@/components/ui/sonner";
import { AppDataProvider } from "@/lib/app-data";
import "./globals.css";

const body = Hanken_Grotesk({ variable: "--font-body", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: { default: "ScoreToSavings", template: "%s | ScoreToSavings" },
  description: "See what your credit score costs you in rupees, and where your next payment should go.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} antialiased`}>
      <body className="font-sans">
        <AppDataProvider>
          <AppShell>{children}</AppShell>
        </AppDataProvider>
        <Toaster position="bottom-right" theme="light" mobileOffset={{ bottom: 96 }} />
      </body>
    </html>
  );
}
