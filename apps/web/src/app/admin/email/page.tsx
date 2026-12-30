import { EmailView } from "@/components/admin/views/email";
import { adminHead } from "@/lib/admin/head";

export const metadata = adminHead(
  "Email & Communications",
  "Edit and preview email templates and review campaign delivery.",
);

export default function Page() {
  return <EmailView />;
}
