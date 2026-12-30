import {
  Activity,
  BarChart3,
  BellRing,
  Code2,
  CreditCard,
  GraduationCap,
  HeartPulse,
  LayoutGrid,
  LibraryBig,
  ListChecks,
  Mail,
  ScrollText,
  Settings,
  ShieldCheck,
  Timer,
  Users,
  type LucideIcon,
} from "lucide-react";

export type AdminPath =
  | "/admin"
  | "/admin/analytics"
  | "/admin/users"
  | "/admin/learning"
  | "/admin/sessions"
  | "/admin/ielts"
  | "/admin/revenue"
  | "/admin/email"
  | "/admin/content"
  | "/admin/questions"
  | "/admin/notifications"
  | "/admin/roles"
  | "/admin/developer"
  | "/admin/health"
  | "/admin/audit"
  | "/admin/settings";
export type NavItem = { to: AdminPath; label: string; icon: LucideIcon; keywords: string };
export const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: "Insights",
    items: [
      { to: "/admin", label: "Overview", icon: LayoutGrid, keywords: "dashboard home kpi" },
      {
        to: "/admin/analytics",
        label: "Analytics",
        icon: BarChart3,
        keywords: "growth funnel acquisition retention",
      },
    ],
  },
  {
    label: "Learners",
    items: [
      { to: "/admin/users", label: "Users", icon: Users, keywords: "learners accounts profiles" },
      {
        to: "/admin/learning",
        label: "Learning Activity",
        icon: Activity,
        keywords: "lessons practice exercises",
      },
      {
        to: "/admin/sessions",
        label: "Sessions & Engagement",
        icon: Timer,
        keywords: "devices cohorts retention",
      },
      {
        to: "/admin/ielts",
        label: "IELTS Performance",
        icon: GraduationCap,
        keywords: "band scores skills",
      },
    ],
  },
  {
    label: "Business",
    items: [
      {
        to: "/admin/revenue",
        label: "Subscriptions & Revenue",
        icon: CreditCard,
        keywords: "mrr arr plans pricing transactions",
      },
    ],
  },
  {
    label: "Communications",
    items: [
      {
        to: "/admin/email",
        label: "Email & Communications",
        icon: Mail,
        keywords: "templates campaigns delivery",
      },
      {
        to: "/admin/content",
        label: "Content Management",
        icon: LibraryBig,
        keywords: "lessons passages mock exams",
      },
      {
        to: "/admin/questions",
        label: "Practice Test Questions",
        icon: ListChecks,
        keywords: "upload publish question bank csv",
      },
      {
        to: "/admin/notifications",
        label: "Notifications & Announcements",
        icon: BellRing,
        keywords: "newsletter alerts subscribers",
      },
    ],
  },
  {
    label: "Access & platform",
    items: [
      {
        to: "/admin/roles",
        label: "Roles & Permissions",
        icon: ShieldCheck,
        keywords: "access matrix team",
      },
      {
        to: "/admin/developer",
        label: "Developer Tools",
        icon: Code2,
        keywords: "logs errors api deployments",
      },
      {
        to: "/admin/health",
        label: "System Health",
        icon: HeartPulse,
        keywords: "uptime status services",
      },
      { to: "/admin/audit", label: "Audit Logs", icon: ScrollText, keywords: "history actions" },
      {
        to: "/admin/settings",
        label: "Settings",
        icon: Settings,
        keywords: "branding languages pricing maintenance",
      },
    ],
  },
];
export const navItems = navGroups.flatMap((g) =>
  g.items.map((item) => ({ ...item, group: g.label })),
);
export function activeItem(pathname: string) {
  const path = pathname.replace(/\/$/, "") || "/admin";
  return (
    navItems.find((item) => item.to !== "/admin" && path.startsWith(item.to)) ??
    navItems.find((item) => item.to === "/admin")
  );
}
