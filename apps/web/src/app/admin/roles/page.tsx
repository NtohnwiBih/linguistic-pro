import { RolesView } from "@/components/admin/views/roles";
import { adminHead } from "@/lib/admin/head";

export const metadata = adminHead(
  "Roles & Permissions",
  "Manage roles, assignments and granular permissions.",
);

export default function Page() {
  return <RolesView />;
}
