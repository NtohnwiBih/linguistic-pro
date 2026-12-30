import { Platform } from "@/components/platform";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Settings · linguisticPro",
  description: "Personalize your language learning rhythm and preferences.",
  ogTitle: "Settings · linguisticPro",
  ogDescription: "Your learning journey, your way.",
});

export default function Page() {
  return <Platform view="settings" />;
}
