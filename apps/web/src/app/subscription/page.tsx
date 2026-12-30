import { Platform } from "@/components/platform";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Subscription and credits · linguisticPro",
  description: "See your credits, your next subscription date and top up when you need more.",
  ogTitle: "Subscription and credits · linguisticPro",
  ogDescription: "One monthly price for your region, with savings for 3, 6 and 12 months.",
});

export default function Page() {
  return <Platform view="subscription" />;
}
