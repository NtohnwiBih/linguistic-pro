import { Platform } from "@/components/platform";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Study plan · linguisticPro",
  description: "Small daily steps toward your language goals.",
  ogTitle: "Study plan · linguisticPro",
  ogDescription: "Your focused weekly language practice plan.",
});

export default function Page() {
  return <Platform view="plan" />;
}
