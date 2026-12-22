"use client";

import { Flame, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { primaryNav, secondaryNav } from "./nav-config";
import { NavLink } from "./nav-link";
import { LogoMark } from "@/components/brand/logo-mark";
import { Logo, LogoImage } from "@/components/site/logo";

const ACTIVE = "bg-primary-soft text-primary";
const INACTIVE = "text-muted-foreground hover:bg-muted hover:text-foreground";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const t = useTranslations("nav");
  const toggleLabel = collapsed ? t("expandSidebar") : t("collapseSidebar");

  return (
    <aside
      className={cn(
        "border-border bg-card fixed inset-y-0 left-0 z-30 hidden flex-col border-r p-4 md:flex",
        collapsed ? "w-20" : "w-60",
      )}
    >
      <Link
        href={ROUTES.home}
        aria-label={t("homeLink")}
        className="mt-3 mb-10 flex items-center justify-center gap-2"
      >
        {collapsed ? <LogoMark /> : <LogoImage />}
      </Link>

      <nav aria-label={t("mainNavigation")} className="space-y-2">
        {primaryNav.map(({ href, labelKey, icon: Icon }) => (
          <NavLink
            key={href}
            href={href}
            exact
            title={collapsed ? t(labelKey) : undefined}
            activeClassName={ACTIVE}
            inactiveClassName={INACTIVE}
            className={cn(
              "flex h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold",
              collapsed && "justify-center px-0",
            )}
          >
            <Icon className="size-5 shrink-0" />
            {!collapsed && t(labelKey)}
          </NavLink>
        ))}
      </nav>

      {!collapsed && (
        <p className="text-muted-foreground mt-9 mb-3 px-3 text-[11px] font-semibold tracking-widest uppercase">
          {t("yourWorkspace")}
        </p>
      )}
      <nav aria-label={t("workspaceNavigation")} className={cn("space-y-1", collapsed && "mt-8")}>
        {secondaryNav.map(({ href, labelKey, icon: Icon }) => (
          <NavLink
            key={href}
            href={href}
            title={collapsed ? t(labelKey) : undefined}
            activeClassName={ACTIVE}
            inactiveClassName={INACTIVE}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm",
              collapsed && "justify-center px-0",
            )}
          >
            <Icon className="size-[18px] shrink-0" />
            {!collapsed && t(labelKey)}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-6">
        {!collapsed && (
          <div className="border-border mb-5 flex items-center gap-3 border-t px-3 pt-5">
            <Flame className="text-accent size-5" />
            <div>
              <p className="text-sm font-semibold">{t("momentumTitle")}</p>
              <p className="text-muted-foreground mt-1 text-xs">{t("momentumBody")}</p>
            </div>
          </div>
        )}
        <Button
          variant="quiet"
          className="w-full"
          onClick={onToggle}
          aria-label={toggleLabel}
          title={toggleLabel}
        >
          {collapsed ? (
            <PanelLeftOpen />
          ) : (
            <>
              <PanelLeftClose />
              <span>{t("collapseMenu")}</span>
            </>
          )}
        </Button>
      </div>
    </aside>
  );
}
