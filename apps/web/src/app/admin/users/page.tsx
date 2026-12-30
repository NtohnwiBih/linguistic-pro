import { UsersView } from "@/components/admin/views/users";
import { adminHead } from "@/lib/admin/head";

export const metadata = adminHead(
  "Users",
  "Search, filter and manage LinguisticPro learner accounts.",
);

export default function Page() {
  return <UsersView />;
}
