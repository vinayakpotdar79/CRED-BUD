"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartNoAxesCombined, CircleUserRound, HeartPulse, LayoutDashboard, Mail, PencilLine, WalletCards } from "lucide-react";
import { Logo } from "./logo";
import { buttonVariants } from "@/components/ui/button";
import { useAppData } from "@/lib/app-data";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/plan", label: "Plan", icon: WalletCards },
  { href: "/health", label: "Health", icon: HeartPulse },
  { href: "/progress", label: "Progress", icon: ChartNoAxesCombined },
  { href: "/letters", label: "Letters", icon: Mail },
];

const DISCLAIMER = "Rates shown are illustrative. This is general guidance, not financial advice, and it cannot promise a score change.";

function Sidebar({ pathname }: { pathname: string }) {
  const { hasOwn, email } = useAppData();
  const item = (current: boolean) =>
    cn(
      "flex h-12 items-center gap-3 rounded-xl px-4 font-medium transition-colors",
      current ? "bg-white text-pine" : "text-white/75 hover:bg-white/10 hover:text-white",
    );

  return (
    <aside className="pine-panel fixed inset-y-0 left-0 z-40 hidden w-64 flex-col p-4 lg:flex">
      <Link href="/" className="rounded-xl px-2 py-3">
        <Logo light />
      </Link>
      <nav aria-label="Main" className="mt-6">
        <ul className="grid gap-1">
          {TABS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} aria-current={pathname === href ? "page" : undefined} className={item(pathname === href)}>
                <Icon className="size-5" aria-hidden />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-auto grid gap-3">
        <Link href="/start" className="flex h-12 items-center justify-center gap-2 rounded-xl border border-white/20 font-semibold hover:bg-white/10">
          <PencilLine className="size-4" aria-hidden />
          {hasOwn ? "Update numbers" : "Enter my numbers"}
        </Link>
        <Link href="/account" aria-current={pathname === "/account" ? "page" : undefined} className={item(pathname === "/account")}>
          <CircleUserRound className="size-5 shrink-0" aria-hidden />
          <span className="truncate">{email ? "Account" : hasOwn ? "Save account" : "Sign in"}</span>
        </Link>
      </div>
    </aside>
  );
}

function TopBar({ inApp, pathname }: { inApp: boolean; pathname: string }) {
  const { hasOwn } = useAppData();
  return (
    <header className={cn("sticky top-0 z-30 bg-background/90 backdrop-blur", inApp && "border-b lg:hidden")}>
      <div className="wrap flex h-16 items-center justify-between gap-3 sm:h-20">
        <Link href="/" className="rounded-lg">
          <Logo />
        </Link>
        {inApp ? (
          <Link href="/account" aria-label="Account" className="grid size-11 place-items-center rounded-full border bg-card">
            <CircleUserRound className="size-5" aria-hidden />
          </Link>
        ) : (
          pathname !== "/start" && (
            <Link href={hasOwn ? "/overview" : "/account"} className={buttonVariants({ variant: "outline", className: "h-11 rounded-full px-5 font-semibold" })}>
              {hasOwn ? "My overview" : "Sign in"}
            </Link>
          )
        )}
      </div>
    </header>
  );
}

function BottomBar({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {TABS.map(({ href, label, icon: Icon }) => {
          const current = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={cn("grid justify-items-center gap-1 pt-2 pb-2.5 text-xs font-medium", current ? "text-primary" : "text-muted-foreground")}
              >
                <span className={cn("grid h-7 w-12 place-items-center rounded-full", current && "bg-leaf-soft")}>
                  <Icon className="size-5" aria-hidden />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Sidebar on wide screens, bottom bar on small ones, and a plain header outside the app. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const inApp = pathname === "/account" || TABS.some((tab) => tab.href === pathname);

  return (
    <>
      {inApp && <Sidebar pathname={pathname} />}
      <div className={cn("flex min-h-dvh flex-col", inApp && "lg:pl-64")}>
        <TopBar inApp={inApp} pathname={pathname} />
        <main className="flex-1 pb-12">{children}</main>
        <footer className={cn("border-t py-6 text-sm text-muted-foreground", inApp && "pb-28 lg:pb-6")}>
          <p className="wrap">{DISCLAIMER}</p>
        </footer>
      </div>
      {inApp && <BottomBar pathname={pathname} />}
    </>
  );
}
