import { OverviewView } from "@/components/admin/views/overview";
import { adminHead } from "@/lib/admin/head";

export const metadata = adminHead(
  "Overview",
  "Growth, revenue and learning health for LinguisticPro at a glance.",
);

export default function Page() {
  return <OverviewView />;
}
