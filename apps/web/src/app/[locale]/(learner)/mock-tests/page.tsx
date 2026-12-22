import { MockTestsView } from "@/features/mock-tests/mock-tests-view";
import { initPage } from "@/lib/locale";
import { metadataFor, type LocalePageProps } from "@/lib/metadata";

export const generateMetadata = metadataFor("mockTests");

export default async function MockTestsPage({ params }: LocalePageProps) {
  await initPage(params);
  return <MockTestsView />;
}
