import { RevenueView } from "@/components/admin/views/revenue";
import { adminHead } from "@/lib/admin/head";

export const metadata = adminHead(
  "Subscriptions & Revenue",
  "Plans, recurring revenue, regional pricing and transactions.",
);

export default function Page() {
  return <RevenueView />;
}
