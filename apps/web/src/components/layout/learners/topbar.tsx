"use client";

import { Bell, ChevronDown, LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link, useRouter } from "@/i18n/navigation";
import { ROUTES } from "@/lib/routes";
import { useLearnerStore } from "@/stores/learner-store";
import { secondaryNav } from "./nav-config";
import { LogoImage } from "@/components/site/logo";

export function Topbar() {
  const t = useTranslations("nav");
  const router = useRouter();
  const user = useLearnerStore((s) => s.user);
  const signOut = useLearnerStore((s) => s.signOut);

  if (!user) return null;
  const firstName = user.name.split(" ")[0];

  const handleSignOut = () => {
    signOut();
    router.push(ROUTES.welcome);
  };

  return (
    <header className="border-border bg-background/90 sticky top-0 z-40 flex h-[calc(5rem+env(safe-area-inset-top))] items-center justify-between border-b px-5 pt-[env(safe-area-inset-top)] backdrop-blur md:px-9">
      <Link href={ROUTES.home} className="md:hidden" aria-label={t("homeLink")}>
        <LogoImage />
      </Link>
      <p className="text-muted-foreground hidden text-sm md:block">{t("tagline")}</p>

      <div className="flex items-center gap-3">
        <Button asChild variant="quiet" size="icon">
          <Link
            href={ROUTES.notifications}
            aria-label={t("notifications")}
            title={t("notifications")}
          >
            <Bell className="size-5" />
          </Link>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="quiet" aria-label={t("openProfileMenu")} className="h-11 gap-2 px-1">
              <span className="bg-primary-soft text-primary grid size-9 place-items-center rounded-full font-semibold">
                {user.name.charAt(0).toUpperCase()}
              </span>
              <span className="text-foreground hidden max-w-32 truncate lg:inline">
                {firstName}
              </span>
              <ChevronDown className="size-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60 p-2">
            <DropdownMenuLabel>
              <span className="block truncate">{user.name}</span>
              <span className="text-muted-foreground mt-1 block truncate text-xs font-normal">
                {user.email}
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {secondaryNav.map(({ href, labelKey, icon: Icon }) => (
              <DropdownMenuItem asChild key={href}>
                <Link href={href} className="min-h-10">
                  <Icon />
                  {t(labelKey)}
                </Link>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={handleSignOut} className="text-destructive min-h-10">
              <LogOut />
              {t("signOut")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
