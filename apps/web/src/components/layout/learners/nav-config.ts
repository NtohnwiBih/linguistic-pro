import {
  Bell,
  Bookmark,
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardList,
  Compass,
  Home,
  RotateCcw,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { ROUTES, type AppRoute } from "@/lib/routes";

export interface NavItem {
  href: AppRoute;
  /** Key under the `nav` message namespace. */
  labelKey:
    | "home"
    | "practice"
    | "review"
    | "progress"
    | "studyPlan"
    | "mockTests"
    | "savedQuestions"
    | "notifications"
    | "settings";
  icon: LucideIcon;
}

/** Shown in the sidebar and the mobile bottom bar. */
export const primaryNav: readonly NavItem[] = [
  { href: ROUTES.home, labelKey: "home", icon: Home },
  { href: ROUTES.practice, labelKey: "practice", icon: Compass },
  { href: ROUTES.review, labelKey: "review", icon: RotateCcw },
  { href: ROUTES.progress, labelKey: "progress", icon: ChartNoAxesCombined },
];

/** Shown in the sidebar workspace section and the profile menu. */
export const secondaryNav: readonly NavItem[] = [
  { href: ROUTES.studyPlan, labelKey: "studyPlan", icon: CalendarDays },
  { href: ROUTES.mockTests, labelKey: "mockTests", icon: ClipboardList },
  { href: ROUTES.savedQuestions, labelKey: "savedQuestions", icon: Bookmark },
  { href: ROUTES.notifications, labelKey: "notifications", icon: Bell },
  { href: ROUTES.settings, labelKey: "settings", icon: Settings },
];
