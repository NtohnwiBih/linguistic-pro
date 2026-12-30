import { Platform } from "@/components/platform";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "AI insights · linguisticPro",
  description: "Understand your strengths and discover where to improve.",
  ogTitle: "AI insights · linguisticPro",
  ogDescription: "A clearer picture of your language progress.",
});

export default function Page() {
  return <Platform view="insights" />;
}
