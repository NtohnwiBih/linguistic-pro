import { SettingsView } from "@/features/settings/settings-view";
import { initPage } from "@/lib/locale";
import { metadataFor, type LocalePageProps } from "@/lib/metadata";

export const generateMetadata = metadataFor("settings");

export default async function SettingsPage({ params }: LocalePageProps) {
  await initPage(params);
  return <SettingsView />;
}
