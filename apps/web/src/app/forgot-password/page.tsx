import { AuthExperience } from "@/components/auth-experience";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Forgot password · linguisticPro",
  description:
    "Forgot password with linguisticPro and Lingi. Explore a welcoming, frontend-only IELTS learning experience.",
  ogTitle: "Forgot password · linguisticPro",
  ogDescription:
    "Forgot password with linguisticPro and Lingi. Explore a welcoming, frontend-only IELTS learning experience.",
});

export default function Page() {
  return <AuthExperience mode="forgot-password" />;
}
