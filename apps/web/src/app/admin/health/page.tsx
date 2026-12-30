import { HealthView } from "@/components/admin/views/health";
import { adminHead } from "@/lib/admin/head";

export const metadata = adminHead(
  "System Health",
  "Uptime, service status, background jobs and storage.",
);

export default function Page() {
  return <HealthView />;
}
