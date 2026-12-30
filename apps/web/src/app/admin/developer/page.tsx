import { DeveloperView } from "@/components/admin/views/developer";
import { adminHead } from "@/lib/admin/head";

export const metadata = adminHead(
  "Developer Tools",
  "API monitoring, errors, deployments and application logs.",
);

export default function Page() {
  return <DeveloperView />;
}
