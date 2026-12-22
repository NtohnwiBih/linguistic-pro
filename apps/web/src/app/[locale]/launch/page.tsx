import type { Metadata } from "next";
import { LaunchScreen } from "@/features/launch/launch-screen";
import { initPage } from "@/lib/locale";
import type { LocalePageProps } from "@/lib/metadata";

export const metadata: Metadata = { title: "linguisticPro", robots: { index: false } };

export default async function LaunchPage({ params }: LocalePageProps) {
  await initPage(params);
  return <LaunchScreen />;
}