import { SettingsView } from "@/components/admin/views/settings";
import { adminHead } from "@/lib/admin/head";

export const metadata = adminHead(
  "Settings",
  "Platform configuration, branding, pricing and notifications.",
);

export default function Page() {
  return <SettingsView />;
}
