"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AlertTriangle, BarChart3, ChevronRight, Clock3, LogOut, Menu, ServerCog, Settings2, TerminalSquare } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings2 }
];

export function AppShell({ serverName, children }: { serverName: string; children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-screen text-slate-100">
      <div className="page-grid pointer-events-none fixed inset-0 opacity-30" />
      <div className="relative mx-auto flex min-h-screen max-w-[1920px]">
        <aside
          className={cn(
            "glass-panel fixed inset-y-0 left-0 z-50 w-72 border-r border-white/8 p-4 transition-transform duration-300 lg:static lg:translate-x-0",
            mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          )}
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400/15 text-cyan-200">
                <ServerCog className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-slate-400">Control Tower</p>
                <h1 className="text-lg font-semibold text-white">{serverName}</h1>
              </div>
            </div>

            <nav className="mt-6 space-y-2">
              {nav.map((item) => {
                const active = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center justify-between rounded-2xl px-4 py-3 text-sm transition",
                      active ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    <ChevronRight className={cn("h-4 w-4 opacity-60", active && "opacity-100")} />
                  </Link>
                );
              })}
            </nav>

            <div className="mt-6 grid gap-3">
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <Clock3 className="h-4 w-4 text-cyan-200" />
                  Live refresh
                </div>
                <p className="mt-2 text-sm text-slate-400">Metrics, container states, and alerts stay updated every few seconds.</p>
              </div>
              <div className="rounded-2xl border border-amber-400/20 bg-amber-400/10 p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-amber-100">
                  <AlertTriangle className="h-4 w-4" />
                  Quick note
                </div>
                <p className="mt-2 text-sm text-amber-50/80">Mock mode activates automatically if the Docker socket is missing.</p>
              </div>
            </div>

            <div className="mt-auto space-y-3">
              <Button
                variant="ghost"
                className="justify-start border border-white/10 bg-white/5"
                onClick={async () => {
                  await fetch("/api/auth/logout", { method: "POST" });
                  window.location.href = "/login";
                }}
              >
                <LogOut className="h-4 w-4" />
                Log out
              </Button>
              <p className="px-1 text-xs text-slate-500">Solo-developer portfolio build with production-grade polish.</p>
            </div>
          </div>
        </aside>

        <div className="flex min-h-screen w-full flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b border-white/8 bg-slate-950/70 backdrop-blur-xl">
            <div className="flex items-center justify-between px-4 py-4 md:px-6 lg:px-8">
              <div className="flex items-center gap-3">
                <Button variant="ghost" className="lg:hidden" onClick={() => setMobileOpen((value) => !value)}>
                  <Menu className="h-4 w-4" />
                </Button>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Home Server Control Tower</p>
                  <h2 className="text-lg font-semibold text-white">Operational Dashboard</h2>
                </div>
              </div>
              <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 md:flex">
                <TerminalSquare className="h-4 w-4 text-cyan-300" />
                Docker-backed monitoring
              </div>
            </div>
          </header>

          <main className="relative flex-1 px-4 py-5 md:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
