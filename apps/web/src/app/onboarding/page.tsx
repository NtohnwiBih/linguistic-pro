import { OnboardingExperience } from "@/components/onboarding-experience";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Your personal learning journey · linguisticPro",
  description:
    "Your personal learning journey with linguisticPro and Lingi. Explore a welcoming, frontend-only IELTS learning experience.",
  ogTitle: "Your personal learning journey · linguisticPro",
  ogDescription:
    "Your personal learning journey with linguisticPro and Lingi. Explore a welcoming, frontend-only IELTS learning experience.",
});

export default function Page() {
  return <OnboardingExperience />;
}
