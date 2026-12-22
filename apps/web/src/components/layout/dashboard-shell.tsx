"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Sidebar } from "./learners/sidebar";
import { Topbar } from "./learners/topbar";
import { MobileNav } from "./learners/mobile-nav";

/** Authenticated app frame: desktop sidebar, top bar, mobile tab bar. Mounted once in the learner layout. */
export function DashboardShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="bg-background min-h-dvh">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <div className={cn(collapsed ? "md:pl-20" : "md:pl-60")}>
        <Topbar />
        <main className="mx-auto max-w-8xl px-5 pt-7 pb-28 md:px-9 md:pt-9 md:pb-10">
          {children}
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
