import { TestRunner } from "@/components/tests/runner";
import { findTest } from "@/lib/tests/ielts";
import { pageMetadata } from "@/lib/metadata";
import type { Metadata } from "next";

type Props = { params: Promise<{ testId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { testId } = await params;
  const name = findTest(testId)?.name ?? "Test";
  return pageMetadata({
    title: `${name} · linguisticPro`,
    description: `${name} in IELTS format, timed section by section like the real exam.`,
    ogTitle: `${name} · linguisticPro`,
    ogDescription: "Timed tests in IELTS format, with an answer-by-answer analysis afterwards.",
    noindex: true,
  });
}

export default async function Page({ params }: Props) {
  const { testId } = await params;
  return <TestRunner key={testId} testId={testId} />;
}
