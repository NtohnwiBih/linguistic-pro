import { AuthExperience } from "@/components/auth-experience";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Reset password · linguisticPro",
  description:
    "Reset password with linguisticPro and Lingi. Explore a welcoming, frontend-only IELTS learning experience.",
  ogTitle: "Reset password · linguisticPro",
  ogDescription:
    "Reset password with linguisticPro and Lingi. Explore a welcoming, frontend-only IELTS learning experience.",
});

export default function Page() {
  return <AuthExperience mode="reset-password" />;
}
