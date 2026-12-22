import { WritingTest } from "@/features/writing/writing-test";
import { initPage } from "@/lib/locale";
import { metadataFor, type LocalePageProps } from "@/lib/metadata";

export const generateMetadata = metadataFor("examWriting");

export default async function WritingPage({ params }: LocalePageProps) {
  await initPage(params);
  return <WritingTest />;
}
