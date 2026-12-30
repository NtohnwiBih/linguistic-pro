import { Platform } from "@/components/platform";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Practice · linguisticPro",
  description: "Focused language practice for your next breakthrough.",
  ogTitle: "Practice · linguisticPro",
  ogDescription: "Build your language skills with focused practice.",
});

export default function Page() {
  return <Platform view="practice" />;
}
