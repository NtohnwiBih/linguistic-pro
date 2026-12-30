"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Bell,
  CalendarDays,
  ChevronRight,
  Download,
  FilePlus2,
  LogOut,
  Megaphone,
  Plus,
  Search,
  Send,
  UserCog,
  UserPlus,
  ExternalLink,
  Languages,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { RANGES, ago, initials, me, rangeInfo, type Range } from "@/lib/admin/data";
import { cn } from "@/lib/utils";
import { useAdmin } from "./admin-context";
import { activeItem, navGroups, navItems } from "./nav";
import { StatusBadge } from "./ui";

/** Menu labels name the chosen test instead of always saying IELTS. */
function useLabel() {
  const { workspace } = useAdmin();
  return (label: string) => label.replace("IELTS", workspace?.test.name ?? "Test");
}

function AdminSidebar({ pathname }: { pathname: string }) {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const { notices } = useAdmin();
  const label = useLabel();
  const collapsed = state === "collapsed" && !isMobile;
  const active = activeItem(pathname);
  const unread = notices.filter((n) => !n.read).length;
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-3 py-4">
        <Link
          href="/admin"
          className="flex items-center gap-2 overflow-hidden"
          onClick={() => setOpenMobile(false)}
        >
          {collapsed ? (
            <span className="grid size-8 place-items-center rounded-[10px] bg-primary font-heading text-sm font-extrabold text-primary-foreground">
              lP
            </span>
          ) : (
            <>
              <span className="wordmark !text-[21px]">
                linguistic<span>Pro</span>
                <span className="wordmark-dot">.</span>
              </span>
              <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                Admin
              </span>
            </>
          )}
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {navGroups.map((group) => (
          <SidebarGroup key={group.label} className="py-1">
            <SidebarGroupLabel className="text-[10px] font-semibold uppercase tracking-[1.4px]">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton
                      asChild
                      isActive={active?.to === item.to}
                      tooltip={label(item.label)}
                      className={cn(
                        "h-9 text-[13px]",
                        item.to === "/admin/notifications" && unread > 0 && "pr-8",
                      )}
                    >
                      <Link href={item.to} onClick={() => setOpenMobile(false)}>
                        <item.icon />
                        <span>{label(item.label)}</span>
                      </Link>
                    </SidebarMenuButton>
                    {item.to === "/admin/notifications" && unread > 0 && (
                      <SidebarMenuBadge>{unread}</SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="p-3">
        {!collapsed && (
          <div className="rounded-xl bg-secondary/70 p-3 text-xs">
            <div className="flex items-center gap-2 font-medium text-primary">
              <span className="size-1.5 rounded-full bg-positive" /> All systems operational
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Sample data · nothing here is live
            </p>
          </div>
        )}
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function Crumbs({ pathname, className }: { pathname: string; className?: string }) {
  const { users } = useAdmin();
  const label = useLabel();
  const item = activeItem(pathname);
  const userId = pathname.match(/^\/admin\/users\/([^/]+)/)?.[1];
  const user = userId ? users.find((u) => u.id === userId) : undefined;
  return (
    <nav aria-label="Breadcrumb" className={cn("min-w-0 text-xs text-muted-foreground", className)}>
      <ol className="flex min-w-0 items-center gap-1.5">
        <li>
          <Link href="/admin" className="hover:text-foreground">
            Admin
          </Link>
        </li>
        {item && item.to !== "/admin" && (
          <>
            <ChevronRight className="size-3 shrink-0" />
            <li className="hidden whitespace-nowrap sm:block lg:hidden xl:block">{item.group}</li>
            <ChevronRight className="hidden size-3 shrink-0 sm:block lg:hidden xl:block" />
          </>
        )}
        {item && item.to === "/admin" && <ChevronRight className="size-3 shrink-0" />}
        {item && (
          <li
            className={cn("truncate", !userId && "font-medium text-foreground")}
            {...(!userId ? { "aria-current": "page" as const } : {})}
          >
            {userId ? (
              <Link href={item.to} className="hover:text-foreground">
                {label(item.label)}
              </Link>
            ) : (
              label(item.label)
            )}
          </li>
        )}
        {userId && (
          <>
            <ChevronRight className="size-3 shrink-0" />
            <li className="truncate font-medium text-foreground" aria-current="page">
              {user?.name ?? "Unknown learner"}
            </li>
          </>
        )}
      </ol>
    </nav>
  );
}

function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { users } = useAdmin();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        aria-label="Search the dashboard"
        className="h-9 w-9 shrink-0 justify-start gap-2 bg-card px-0 text-xs font-normal text-muted-foreground md:w-44 md:px-3 2xl:w-72"
      >
        <Search className="mx-auto md:mx-0" />
        <span className="hidden md:inline">Search</span>
        <kbd className="ml-auto hidden rounded border border-border bg-muted px-1.5 text-[10px] md:inline">
          ⌘K
        </kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search pages and learners…" />
        <CommandList>
          <CommandEmpty>
            Nothing found. Try a page name, a learner or an email address.
          </CommandEmpty>
          <CommandGroup heading="Pages">
            {navItems.map((item) => (
              <CommandItem
                key={item.to}
                value={`${item.label} ${item.keywords}`}
                onSelect={() => {
                  setOpen(false);
                  router.push(item.to);
                }}
              >
                <item.icon /> {item.label}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Learners">
            {users.slice(0, 60).map((u) => (
              <CommandItem
                key={u.id}
                value={`${u.name} ${u.email} ${u.country}`}
                onSelect={() => {
                  setOpen(false);
                  router.push(`/admin/users/${u.id}`);
                }}
              >
                <span className="grid size-6 place-items-center rounded-full bg-secondary text-[9px] font-semibold text-primary">
                  {initials(u.name)}
                </span>
                <span className="truncate">{u.name}</span>
                <span className="ml-auto hidden truncate text-xs text-muted-foreground sm:inline">
                  {u.email}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}

function NotificationBell() {
  const { notices, setNoticeRead, markAllRead } = useAdmin();
  const [open, setOpen] = useState(false);
  const unread = notices.filter((n) => !n.read).length;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative shrink-0"
          aria-label={`Notifications, ${unread} unread`}
        >
          <Bell />
          {unread > 0 && (
            <span className="absolute right-2 top-2 size-2 rounded-full bg-ink-rose ring-2 ring-background" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(22rem,calc(100vw-2rem))] p-0">
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Notifications</p>
            <p className="text-[11px] text-muted-foreground">
              {unread ? `${unread} unread` : "All caught up"}
            </p>
          </div>
          <Button variant="ghost" size="sm" disabled={!unread} onClick={markAllRead}>
            Mark all read
          </Button>
        </div>
        <ul className="max-h-80 overflow-y-auto">
          {notices.slice(0, 6).map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => setNoticeRead(n.id, true)}
                className={cn(
                  "grid w-full gap-1 border-b border-border px-4 py-3 text-left hover:bg-secondary/50",
                  !n.read && "bg-secondary/30",
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <StatusBadge
                    status={n.type}
                    tone={
                      n.severity === "Critical"
                        ? "rose"
                        : n.severity === "Warning"
                          ? "peach"
                          : "blue"
                    }
                    dot={!n.read}
                  />
                  <span className="text-[11px] text-muted-foreground">{ago(n.ts)}</span>
                </span>
                <span className="text-xs font-medium">{n.title}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="p-2">
          <Button asChild variant="ghost" size="sm" className="w-full">
            <Link href="/admin/notifications" onClick={() => setOpen(false)}>
              Open notification centre
            </Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function AdminShell({
  children,
  onSwitchTest,
}: {
  children: ReactNode;
  onSwitchTest: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { range, setRange, workspace } = useAdmin();
  return (
    <TooltipProvider delayDuration={150}>
      <SidebarProvider>
        <div className="flex min-h-screen w-full bg-background">
          <AdminSidebar pathname={pathname} />
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border bg-background/90 px-3 backdrop-blur-md sm:px-5">
              <SidebarTrigger className="size-9 shrink-0" />
              <Button
                variant="outline"
                size="sm"
                className="h-9 shrink-0 gap-1.5 bg-card px-2 text-xs sm:px-2.5"
                aria-label={`Switch test, now ${workspace?.language.name} ${workspace?.test.name}`}
                onClick={onSwitchTest}
              >
                <Languages className="hidden size-3.5 text-muted-foreground sm:block" />
                <span className="hidden xl:inline">{workspace?.language.name} ·</span>
                <span className="max-w-[2.75rem] truncate sm:max-w-[9rem]">
                  {workspace?.test.name}
                </span>
              </Button>
              <Crumbs pathname={pathname} className="hidden flex-1 lg:block" />
              <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
                <GlobalSearch />
                <Select value={range} onValueChange={(v) => setRange(v as Range)}>
                  <SelectTrigger
                    aria-label="Date range"
                    className="h-9 w-auto shrink-0 gap-1.5 bg-card px-2.5 text-xs sm:px-3"
                  >
                    <CalendarDays className="size-3.5 text-muted-foreground" />
                    <span>
                      <span className="sm:hidden">{rangeInfo(range).short}</span>
                      <span className="hidden sm:inline">{rangeInfo(range).label}</span>
                    </span>
                  </SelectTrigger>
                  <SelectContent align="end">
                    {RANGES.map((r) => (
                      <SelectItem key={r.value} value={r.value} className="text-xs">
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      size="icon"
                      className="shrink-0 sm:w-auto sm:px-3"
                      aria-label="Quick actions"
                    >
                      <Plus /> <span className="hidden text-xs sm:inline">Quick actions</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="text-xs text-muted-foreground">
                      Create
                    </DropdownMenuLabel>
                    <DropdownMenuItem onSelect={() => router.push("/admin/notifications")}>
                      <Megaphone /> New announcement
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => router.push("/admin/email")}>
                      <Send /> New email campaign
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => router.push("/admin/content")}>
                      <FilePlus2 /> Add learning content
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => router.push("/admin/roles")}>
                      <UserPlus /> Invite a team member
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={() =>
                        toast.success("Report prepared", {
                          description: `A sample summary for ${rangeInfo(range).label.toLowerCase()} is ready. No file is created in this preview.`,
                        })
                      }
                    >
                      <Download /> Export summary report
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <NotificationBell />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="flex shrink-0 items-center gap-2 rounded-full p-0.5 text-left"
                      aria-label="Account menu"
                    >
                      <span className="grid size-9 place-items-center rounded-full bg-secondary text-[11px] font-semibold text-primary">
                        {initials(me.name)}
                      </span>
                      <span className="hidden pr-2 text-xs leading-tight xl:block">
                        <span className="block font-medium">{me.name}</span>
                        <span className="text-muted-foreground">{me.role}</span>
                      </span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-60">
                    <DropdownMenuLabel>
                      <span className="block text-sm">{me.name}</span>
                      <span className="block text-xs font-normal text-muted-foreground">
                        {me.email}
                      </span>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => router.push("/admin/settings")}>
                      <UserCog /> Profile and settings
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => router.push("/")}>
                      <ExternalLink /> Open the learner app
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={() =>
                        toast("You're still signed in", {
                          description:
                            "This preview has no real sign-in, so there is nothing to sign out of.",
                        })
                      }
                    >
                      <LogOut /> Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </header>
            <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-16 pt-5 sm:px-6 lg:px-8 lg:pt-8">
              <Crumbs pathname={pathname} className="mb-4 lg:hidden" />
              {children}
            </main>
          </div>
        </div>
      </SidebarProvider>
    </TooltipProvider>
  );
}
