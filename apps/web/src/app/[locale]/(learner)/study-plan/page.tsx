import { StudyPlanView } from "@/features/study-plan/study-plan-view";
import { initPage } from "@/lib/locale";
import { metadataFor, type LocalePageProps } from "@/lib/metadata";

export const generateMetadata = metadataFor("studyPlan");

export default async function StudyPlanPage({ params }: LocalePageProps) {
  await initPage(params);
  return <StudyPlanView />;
}
