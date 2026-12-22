import "dotenv/config";
/**
 * Seeds reference data: the IELTS exam module, subscription plans and the mistake taxonomy.
 * Idempotent: safe to run repeatedly. Content (passages, questions) is authored through the
 * content workflow, not seeded here.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { EvaluatorKind, PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env["DATABASE_URL"] }),
});

const QUESTION_TYPES = [
  ["multiple_choice", "Multiple choice"],
  ["matching_headings", "Matching headings"],
  ["matching_information", "Matching information"],
  ["true_false_not_given", "True / False / Not Given"],
  ["yes_no_not_given", "Yes / No / Not Given"],
  ["sentence_completion", "Sentence completion"],
  ["summary_completion", "Summary completion"],
  ["short_answer", "Short answer"],
  ["note_completion", "Note completion"],
  ["form_completion", "Form completion"],
  ["map_labelling", "Map / plan labelling"],
  ["matching", "Matching"],
] as const;

const READING_TYPES = [
  "multiple_choice",
  "matching_headings",
  "matching_information",
  "true_false_not_given",
  "yes_no_not_given",
  "sentence_completion",
  "summary_completion",
  "short_answer",
  "note_completion",
];
const LISTENING_TYPES = [
  "multiple_choice",
  "matching",
  "form_completion",
  "note_completion",
  "sentence_completion",
  "map_labelling",
  "short_answer",
];

const SKILLS = [
  {
    code: "listening",
    name: "Listening",
    position: 1,
    evaluator: EvaluatorKind.OBJECTIVE,
    durationMinutes: 30,
    questionCount: 40,
    types: LISTENING_TYPES,
  },
  {
    code: "reading",
    name: "Reading",
    position: 2,
    evaluator: EvaluatorKind.OBJECTIVE,
    durationMinutes: 60,
    questionCount: 40,
    types: READING_TYPES,
  },
  {
    code: "writing",
    name: "Writing",
    position: 3,
    evaluator: EvaluatorKind.RUBRIC_AI,
    durationMinutes: 60,
    questionCount: null,
    types: [],
  },
  {
    code: "speaking",
    name: "Speaking",
    position: 4,
    evaluator: EvaluatorKind.RUBRIC_AI,
    durationMinutes: 14,
    questionCount: null,
    types: [],
  },
];

const RUBRICS: { code: string; name: string; skill: string; criteria: [string, string][] }[] = [
  {
    code: "ielts-writing-task1-academic",
    name: "Writing Task 1 (Academic)",
    skill: "writing",
    criteria: [
      ["task_achievement", "Task Achievement"],
      ["coherence_cohesion", "Coherence and Cohesion"],
      ["lexical_resource", "Lexical Resource"],
      ["grammatical_range_accuracy", "Grammatical Range and Accuracy"],
    ],
  },
  {
    code: "ielts-writing-task1-general",
    name: "Writing Task 1 (General Training)",
    skill: "writing",
    criteria: [
      ["task_achievement", "Task Achievement"],
      ["coherence_cohesion", "Coherence and Cohesion"],
      ["lexical_resource", "Lexical Resource"],
      ["grammatical_range_accuracy", "Grammatical Range and Accuracy"],
    ],
  },
  {
    code: "ielts-writing-task2",
    name: "Writing Task 2",
    skill: "writing",
    criteria: [
      ["task_response", "Task Response"],
      ["coherence_cohesion", "Coherence and Cohesion"],
      ["lexical_resource", "Lexical Resource"],
      ["grammatical_range_accuracy", "Grammatical Range and Accuracy"],
    ],
  },
  {
    code: "ielts-speaking",
    name: "Speaking",
    skill: "speaking",
    criteria: [
      ["fluency_coherence", "Fluency and Coherence"],
      ["lexical_resource", "Lexical Resource"],
      ["grammatical_range_accuracy", "Grammatical Range and Accuracy"],
      ["pronunciation", "Pronunciation"],
    ],
  },
];

// SRS §4.10 FR-072. Shared across exams (examId = null).
const MISTAKE_CATEGORIES: [string, string][] = [
  ["source_misunderstanding", "Misunderstanding the source material"],
  ["incorrect_inference", "Incorrect inference"],
  ["paraphrase_confusion", "Confusion about paraphrases or synonyms"],
  ["missed_qualifier", "Missed keywords or qualifiers"],
  ["insufficient_evidence", "Insufficient evidence"],
  ["instruction_misread", "Misunderstood instructions"],
  ["word_limit_spelling", "Word-limit or spelling error"],
  ["vocabulary_grammar", "Vocabulary or grammar issue"],
  ["time_management", "Time-management difficulty"],
];

async function main() {
  const exam = await prisma.exam.upsert({
    where: { code: "ielts" },
    update: {},
    create: {
      code: "ielts",
      name: "IELTS",
      description:
        "International English Language Testing System preparation (unofficial practice).",
      languageCode: "en",
    },
  });

  await prisma.examVersion.upsert({
    where: { examId_version: { examId: exam.id, version: 1 } },
    update: {},
    create: {
      examId: exam.id,
      version: 1,
      config: {
        scale: { min: 0, max: 9, step: 0.5 },
        skills: ["listening", "reading", "writing", "speaking"],
      },
    },
  });

  for (const [position, [code, name, description]] of [
    ["academic", "IELTS Academic", "For university admission and professional registration."],
    [
      "general",
      "IELTS General Training",
      "For work experience, training programmes and migration.",
    ],
  ].entries() as IterableIterator<[number, [string, string, string]]>) {
    await prisma.examVariant.upsert({
      where: { examId_code: { examId: exam.id, code } },
      update: { name, description, position },
      create: { examId: exam.id, code, name, description, position },
    });
  }

  for (const [code, name] of QUESTION_TYPES) {
    await prisma.questionType.upsert({ where: { code }, update: { name }, create: { code, name } });
  }

  for (const { types, ...skill } of SKILLS) {
    const row = await prisma.skill.upsert({
      where: { examId_code: { examId: exam.id, code: skill.code } },
      update: skill,
      create: { ...skill, examId: exam.id },
    });
    for (const typeCode of types) {
      const qt = await prisma.questionType.findUniqueOrThrow({ where: { code: typeCode } });
      await prisma.skillQuestionType.upsert({
        where: { skillId_questionTypeId: { skillId: row.id, questionTypeId: qt.id } },
        update: {},
        create: { skillId: row.id, questionTypeId: qt.id },
      });
    }
  }

  for (const rubric of RUBRICS) {
    const skill = await prisma.skill.findUniqueOrThrow({
      where: { examId_code: { examId: exam.id, code: rubric.skill } },
    });
    const row = await prisma.assessmentRubric.upsert({
      where: { code_version: { code: rubric.code, version: 1 } },
      update: {},
      create: { examId: exam.id, skillId: skill.id, code: rubric.code, name: rubric.name },
    });
    for (const [position, [code, name]] of rubric.criteria.entries()) {
      await prisma.rubricCriterion.upsert({
        where: { rubricId_code: { rubricId: row.id, code } },
        update: { name, position },
        create: { rubricId: row.id, code, name, position },
      });
    }
  }

  for (const [code, name] of MISTAKE_CATEGORIES) {
    const existing = await prisma.mistakeCategory.findFirst({ where: { examId: null, code } });
    if (!existing) await prisma.mistakeCategory.create({ data: { code, name } });
  }

  // Plans. Limits are placeholders to be tuned once usage data exists; payment is out of MVP scope.
  await prisma.plan.upsert({
    where: { code: "free" },
    update: {},
    create: {
      code: "free",
      name: "Free",
      priceCents: 0,
      features: { mockTests: false },
      limits: { ai_feedback_per_month: 3, mock_tests_per_month: 0 },
    },
  });
  await prisma.plan.upsert({
    where: { code: "premium" },
    update: {},
    create: {
      code: "premium",
      name: "Premium",
      priceCents: 1499,
      features: { mockTests: true },
      limits: { ai_feedback_per_month: 60, mock_tests_per_month: 10 },
    },
  });

  console.log("Seeded IELTS exam, skills, question types, rubrics, mistake categories and plans.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
