import { ListeningTest } from "@/features/listening/listening-test";
import { initPage } from "@/lib/locale";
import { metadataFor, type LocalePageProps } from "@/lib/metadata";

// export const generateMetadata = metadataFor("examListening");
export const generateMetadata = metadataFor("examListening");

export default async function ListeningTestOnePage({ params }: LocalePageProps) {
  await initPage(params);
  return <ListeningTest />;
}
