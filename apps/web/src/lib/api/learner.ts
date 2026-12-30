import type { SkillSlug } from "@/lib/skills";
import type { IeltsVariant, LearnerProfile } from "@/types/learner";
import { api } from "./client";

/** Profile as the API returns it. */
export interface ProfileDto {
  exam: string | null;
  variant: string | null;
  targetScore: number | null;
  currentLevel: number | null;
  examDate: string | null;
  country: string | null;
  minutesPerDay: number;
  studyDays: string[];
  focusSkills: string[];
  onboarded: boolean;
}

const dayFromApi = (d: string) => d.charAt(0) + d.slice(1).toLowerCase(); // "MON" -> "Mon"

export const profileFromApi = (dto: ProfileDto): LearnerProfile => ({
  ieltsType: dto.variant === "academic" || dto.variant === "general" ? dto.variant : null,
  targetBand: dto.targetScore,
  currentLevel: dto.currentLevel,
  testDate: dto.examDate,
  country: dto.country,
  minutesPerDay: dto.minutesPerDay,
  days: dto.studyDays.map(dayFromApi),
  focus: dto.focusSkills as SkillSlug[],
});

/** Body for PATCH /learner/profile and POST /learner/onboarding/complete. */
export const profileToApi = (p: LearnerProfile) => ({
  exam: "ielts",
  ...(p.ieltsType && { variant: p.ieltsType satisfies IeltsVariant }),
  targetScore: p.targetBand,
  currentLevel: p.currentLevel,
  examDate: p.testDate,
  country: p.country,
  minutesPerDay: p.minutesPerDay,
  studyDays: p.days.map((d) => d.toUpperCase()),
  focusSkills: p.focus,
});

export async function fetchProfile() {
  const dto = await api<ProfileDto>("/learner/profile");
  return { profile: profileFromApi(dto), onboarded: dto.onboarded };
}

/** Saves the onboarding answers and marks onboarding done in one request. */
export async function completeOnboarding(profile: LearnerProfile) {
  const dto = await api<ProfileDto>("/learner/onboarding/complete", {
    method: "POST",
    body: profileToApi(profile),
  });
  return profileFromApi(dto);
}

export async function saveProfile(patch: LearnerProfile) {
  return profileFromApi(
    await api<ProfileDto>("/learner/profile", { method: "PATCH", body: profileToApi(patch) }),
  );
}
