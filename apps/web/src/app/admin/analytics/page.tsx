import { AnalyticsView } from "@/components/admin/views/analytics";
import { adminHead } from "@/lib/admin/head";

export const metadata = adminHead(
  "Analytics",
  "Acquisition, conversion and retention analytics for LinguisticPro.",
);

export default function Page() {
  return <AnalyticsView />;
}
