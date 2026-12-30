import { Platform } from "@/components/platform";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Your learning overview · linguisticPro",
  description:
    "A clearer path to your language goals. Explore practice, progress, and personalized learning insights.",
  ogTitle: "linguisticPro · Your learning overview",
  ogDescription: "Practice with purpose. See your progress and discover your next step.",
});

export default function Page() {
  return <Platform view="overview" />;
}
