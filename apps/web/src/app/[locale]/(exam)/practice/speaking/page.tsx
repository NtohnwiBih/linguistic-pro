import { SpeakingTest } from "@/features/speaking/speaking-test";
import { initPage } from "@/lib/locale";
import { metadataFor, type LocalePageProps } from "@/lib/metadata";

export const generateMetadata = metadataFor("examSpeaking");

export default async function SpeakingPage({ params }: LocalePageProps) {
  await initPage(params);
  return <SpeakingTest />;
}
