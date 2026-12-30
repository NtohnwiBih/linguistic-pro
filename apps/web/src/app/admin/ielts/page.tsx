import { IeltsView } from "@/components/admin/views/ielts";
import { adminHead } from "@/lib/admin/head";

export const metadata = adminHead(
  "IELTS Performance",
  "Band scores by skill, targets and weakest areas across learners.",
);

export default function Page() {
  return <IeltsView />;
}
