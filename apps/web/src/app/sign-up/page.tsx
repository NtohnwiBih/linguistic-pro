import { AuthExperience } from "@/components/auth-experience";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Sign up · linguisticPro",
  description:
    "Sign up with linguisticPro and Lingi. Explore a welcoming, frontend-only IELTS learning experience.",
  ogTitle: "Sign up · linguisticPro",
  ogDescription:
    "Sign up with linguisticPro and Lingi. Explore a welcoming, frontend-only IELTS learning experience.",
});

export default function Page() {
  return <AuthExperience mode="sign-up" />;
}
