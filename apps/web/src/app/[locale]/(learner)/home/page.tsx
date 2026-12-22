import { HomeView } from "@/features/dashboard/home-view";
import { initPage } from "@/lib/locale";
import { metadataFor, type LocalePageProps } from "@/lib/metadata";

export const generateMetadata = metadataFor("home");

export default async function HomePage({ params }: LocalePageProps) {
  await initPage(params);
  return <HomeView />;
}
