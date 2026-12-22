import { ReadingTest } from "@/features/reading/reading-test";
import { initPage } from "@/lib/locale";
import { metadataFor, type LocalePageProps } from "@/lib/metadata";

export const generateMetadata = metadataFor("examReading");

export default async function ReadingPage({ params }: LocalePageProps) {
  await initPage(params);
  return <ReadingTest />;
}
