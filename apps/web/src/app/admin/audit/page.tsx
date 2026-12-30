import { AuditView } from "@/components/admin/views/audit";
import { adminHead } from "@/lib/admin/head";

export const metadata = adminHead(
  "Audit Logs",
  "A record of administrative actions across the platform.",
);

export default function Page() {
  return <AuditView />;
}
