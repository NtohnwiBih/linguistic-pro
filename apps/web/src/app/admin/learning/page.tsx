import { LearningView } from "@/components/admin/views/learning";
import { adminHead } from "@/lib/admin/head";

export const metadata = adminHead(
  "Learning Activity",
  "How learners practise: lessons, exercises and time spent.",
);

export default function Page() {
  return <LearningView />;
}
