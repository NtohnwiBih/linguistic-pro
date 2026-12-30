import { ContentView } from "@/components/admin/views/content";
import { adminHead } from "@/lib/admin/head";

export const metadata = adminHead(
  "Content Management",
  "Create, publish and organise IELTS learning content.",
);

export default function Page() {
  return <ContentView />;
}
