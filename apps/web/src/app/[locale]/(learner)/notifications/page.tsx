import { NotificationsView } from "@/features/notifications/notifications-view";
import { initPage } from "@/lib/locale";
import { metadataFor, type LocalePageProps } from "@/lib/metadata";

export const generateMetadata = metadataFor("notifications");

export default async function NotificationsPage({ params }: LocalePageProps) {
  await initPage(params);
  return <NotificationsView />;
}
