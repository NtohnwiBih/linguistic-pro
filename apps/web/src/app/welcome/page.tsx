import { WelcomeScreen } from "@/components/experience-shell";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Welcome · linguisticPro",
  description:
    "Welcome with linguisticPro and Lingi. Explore a welcoming, frontend-only IELTS learning experience.",
  ogTitle: "Welcome · linguisticPro",
  ogDescription:
    "Welcome with linguisticPro and Lingi. Explore a welcoming, frontend-only IELTS learning experience.",
});

export default function Page() {
  return <WelcomeScreen />;
}
