import { z } from "zod";

export const sections = ["Listening", "Reading", "Writing", "Speaking"] as const;
export const levels = [
  "A1 · Beginner",
  "A2 · Elementary",
  "B1 · Intermediate",
  "B2 · Upper intermediate",
  "C1 · Advanced",
  "C2 · Proficient",
];
export const bands = ["4.0", "4.5", "5.0", "5.5", "6.0", "6.5", "7.0", "7.5", "8.0", "8.5", "9.0"];
export type LearningProfile = {
  language: string;
  test: string;
  level: string;
  target: string;
  sections: string[];
  days: string;
  minutes: string;
  country: string;
  plan: string;
};
export const initialProfile: LearningProfile = {
  language: "English",
  test: "",
  level: "",
  target: "",
  sections: [...sections],
  days: "",
  minutes: "",
  country: "",
  plan: "1 month",
};
export function stepError(step: number, data: LearningProfile): string {
  if (step === 0 && data.language !== "English") return "Choose English to continue.";
  if (step === 1 && !["IELTS Academic", "IELTS General Training"].includes(data.test))
    return "Choose your IELTS test.";
  if (step === 2 && !levels.includes(data.level)) return "Choose your current English level.";
  if (step === 3 && !bands.includes(data.target)) return "Choose your target band score.";
  if (
    step === 4 &&
    (!data.sections.length || data.sections.some((s) => !sections.some((v) => v === s)))
  )
    return "Choose at least one section to practise.";
  if (
    step === 5 &&
    (!["2", "3", "4", "5", "6", "7"].includes(data.days) ||
      !["15", "30", "45", "60"].includes(data.minutes))
  )
    return "Choose your study days and daily study time.";
  if (step === 6 && !data.country.trim()) return "Select your country of residence.";
  return "";
}
export const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(254),
  password: z.string().min(8, "Use at least 8 characters.").max(128),
});
export const signUpSchema = signInSchema.extend({
  name: z.string().trim().min(2, "Enter your display name (at least 2 characters).").max(60),
  consent: z.literal(true, { error: "Please acknowledge this is a demo account." }),
});
export const emailSchema = z.string().trim().email("Enter a valid email address.").max(254);
export const resetSchema = z
  .object({
    password: z.string().min(8, "Use at least 8 characters.").max(128),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    message: "Your passwords do not match.",
    path: ["confirm"],
  });
export const countries = [
  "United Kingdom",
  "United States",
  "India",
  "Nigeria",
  "Canada",
  "Australia",
  "Pakistan",
  "Bangladesh",
  "United Arab Emirates",
  "Germany",
  "France",
  "Other country",
];
