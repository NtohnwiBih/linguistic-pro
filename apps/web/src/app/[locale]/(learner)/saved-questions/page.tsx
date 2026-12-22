import { SavedQuestionsView } from "@/features/saved/saved-questions-view";
import { initPage } from "@/lib/locale";
import { metadataFor, type LocalePageProps } from "@/lib/metadata";

export const generateMetadata = metadataFor("savedQuestions");

export default async function SavedQuestionsPage({ params }: LocalePageProps) {
  await initPage(params);
  return <SavedQuestionsView />;
}
