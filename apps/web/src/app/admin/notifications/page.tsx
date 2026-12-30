import { NotificationsView } from "@/components/admin/views/notifications";
import { adminHead } from "@/lib/admin/head";

export const metadata = adminHead(
  "Notifications & Announcements",
  "Notification centre, newsletters and in-app announcements.",
);

export default function Page() {
  return <NotificationsView />;
}
