import { AuthExperience } from "@/components/auth-experience";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Sign in · linguisticPro",
  description:
    "Sign in with linguisticPro and Lingi. Explore a welcoming, frontend-only IELTS learning experience.",
  ogTitle: "Sign in · linguisticPro",
  ogDescription:
    "Sign in with linguisticPro and Lingi. Explore a welcoming, frontend-only IELTS learning experience.",
});

export default function Page() {
  return <AuthExperience mode="sign-in" />;
}
