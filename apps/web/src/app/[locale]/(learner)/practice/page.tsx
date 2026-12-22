import { PracticeView } from "@/features/practice/practice-view";
import { initPage } from "@/lib/locale";
import { metadataFor, type LocalePageProps } from "@/lib/metadata";

export const generateMetadata = metadataFor("practice");

export default async function PracticePage({ params }: LocalePageProps) {
  await initPage(params);
  return <PracticeView />;
}
