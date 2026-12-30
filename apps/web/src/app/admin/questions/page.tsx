import { QuestionsView } from "@/components/admin/views/questions";
import { adminHead } from "@/lib/admin/head";

export const metadata = adminHead(
  "Practice Test Questions",
  "Upload practice test questions, check them and publish them to learners.",
);

export default function Page() {
  return <QuestionsView />;
}
