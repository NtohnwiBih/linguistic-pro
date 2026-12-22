import { WebsiteShell } from "@/components/layout/website-shell";
import { EntryRedirect } from "@/features/marketing/entry-redirect";
import { Landing } from "@/features/marketing/landing";
import { SplashScreen } from "@/features/marketing/splash-screen";
import { initPage } from "@/lib/locale";
import { metadataFor, type LocalePageProps } from "@/lib/metadata";

export const generateMetadata = metadataFor("landing", { absolute: true });

export default async function RootPage({ params }: LocalePageProps) {
  await initPage(params);

  // Website in every browser. In the installed app, CSS swaps it for the splash,
  // so the landing page never flashes before EntryRedirect moves the app on.
  return (
    <>
      <EntryRedirect />
      <div className="standalone:hidden">
        <WebsiteShell>
          <Landing />
        </WebsiteShell>
      </div>
      <SplashScreen className="hidden standalone:grid" />
    </>
  );
}