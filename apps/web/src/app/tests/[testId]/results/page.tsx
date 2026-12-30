import { TestResults } from "@/components/tests/results";
import { findTest } from "@/lib/tests/ielts";
import { pageMetadata } from "@/lib/metadata";
import type { Metadata } from "next";

type Props = { params: Promise<{ testId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { testId } = await params;
  const name = findTest(testId)?.name ?? "Test";
  return pageMetadata({
    title: `${name} results · linguisticPro`,
    description: `Your ${name} results: every answer explained, with tips for next time.`,
    ogTitle: `${name} results · linguisticPro`,
    ogDescription: "Your band score, every answer explained and tips for next time.",
    noindex: true,
  });
}

export default async function Page({ params }: Props) {
  const { testId } = await params;
  return <TestResults testId={testId} />;
}
