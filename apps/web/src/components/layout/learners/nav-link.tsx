"use client";

import type { ComponentProps } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface NavLinkProps extends Omit<ComponentProps<typeof Link>, "href"> {
  href: string;
  /** Match only the exact path instead of any nested path. */
  exact?: boolean;
  activeClassName?: string;
  inactiveClassName?: string;
}

/** Link that knows whether it points at the current page (sets `aria-current`). */
export function NavLink({
  href,
  exact = false,
  activeClassName,
  inactiveClassName,
  className,
  ...props
}: NavLinkProps) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(className, active ? activeClassName : inactiveClassName)}
      {...props}
    />
  );
}
