import type { SkillSlug } from "@/lib/skills";

export type IeltsVariant = "academic" | "general";

export interface LearnerUser {
  name: string;
  email: string;
  /** Cached for UI only (showing the Admin link). The API enforces access on every request. */
  role?: string;
  avatarUrl?: string | null | undefined;
  emailVerified?: boolean;
}

export interface LearnerProfile {
  ieltsType: IeltsVariant | null;
  targetBand: number | null;
  currentLevel: number | null;
  /** ISO date, or null when the test is not booked. */
  testDate: string | null;
  /** ISO 3166-1 alpha-2 code, drives local pricing. */
  country: string | null;
  minutesPerDay: number;
  days: string[];
  focus: SkillSlug[];
}