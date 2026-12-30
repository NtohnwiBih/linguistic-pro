import { SessionsView } from "@/components/admin/views/sessions";
import { adminHead } from "@/lib/admin/head";

export const metadata = adminHead(
  "Sessions & Engagement",
  "Sessions, devices, retention cohorts and drop-off analysis.",
);

export default function Page() {
  return <SessionsView />;
}
