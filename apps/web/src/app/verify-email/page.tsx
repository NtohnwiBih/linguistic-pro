import { AuthExperience } from "@/components/auth-experience";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Verify your email · linguisticPro",
  description:
    "Verify your email with linguisticPro and Lingi. Explore a welcoming, frontend-only IELTS learning experience.",
  ogTitle: "Verify your email · linguisticPro",
  ogDescription:
    "Verify your email with linguisticPro and Lingi. Explore a welcoming, frontend-only IELTS learning experience.",
});

export default function Page() {
  return <AuthExperience mode="verify-email" />;
}
