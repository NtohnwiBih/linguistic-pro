import { ReviewView } from "@/features/review/review-view";
import { initPage } from "@/lib/locale";
import { metadataFor, type LocalePageProps } from "@/lib/metadata";

export const generateMetadata = metadataFor("review");

export default async function ReviewPage({ params }: LocalePageProps) {
  await initPage(params);
  return <ReviewView />;
}
