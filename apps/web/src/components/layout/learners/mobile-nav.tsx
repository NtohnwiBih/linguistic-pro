"use client";

import { useTranslations } from "next-intl";
import { primaryNav } from "./nav-config";
import { NavLink } from "./nav-link";

export function MobileNav() {
  const t = useTranslations("nav");

  return (
    <nav
      aria-label={t("mobileNavigation")}
      className="border-border bg-background fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t px-2 pt-2 pb-[max(env(safe-area-inset-bottom),0.6rem)] md:hidden"
    >
      {primaryNav.map(({ href, labelKey, icon: Icon }) => (
        <NavLink
          key={href}
          href={href}
          exact
          activeClassName="text-primary"
          inactiveClassName="text-muted-foreground"
          className="flex min-h-12 flex-col items-center justify-center gap-1 text-[11px] font-semibold"
        >
          <Icon className="size-5" />
          {t(labelKey)}
        </NavLink>
      ))}
    </nav>
  );
}
