import { ProgressView } from "@/features/progress/progress-view";
import { initPage } from "@/lib/locale";
import { metadataFor, type LocalePageProps } from "@/lib/metadata";

export const generateMetadata = metadataFor("progress");

export default async function ProgressPage({ params }: LocalePageProps) {
  await initPage(params);
  return <ProgressView />;
}
