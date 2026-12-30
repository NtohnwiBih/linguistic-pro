/** Languages and tests the admin dashboard can be opened for. Only launched tests have data. */
export type Test = { id: string; name: string; full: string; launched: boolean };
export type Language = { id: string; name: string; native: string; tests: Test[] };
export type Workspace = { language: Language; test: Test };

/** Starting list; admins add more from the chooser. */
export const seedLanguages: Language[] = [
  {
    id: "en",
    name: "English",
    native: "English",
    tests: [
      {
        id: "ielts",
        name: "IELTS",
        full: "International English Language Testing System",
        launched: true,
      },
      {
        id: "toefl",
        name: "TOEFL iBT",
        full: "Test of English as a Foreign Language",
        launched: false,
      },
      {
        id: "pte",
        name: "PTE Academic",
        full: "Pearson Test of English Academic",
        launched: false,
      },
    ],
  },
  {
    id: "fr",
    name: "French",
    native: "Français",
    tests: [
      { id: "tcf", name: "TCF", full: "Test de connaissance du français", launched: false },
      { id: "tef", name: "TEF", full: "Test d'évaluation de français", launched: false },
      {
        id: "delf",
        name: "DELF / DALF",
        full: "Diplôme d'études en langue française",
        launched: false,
      },
    ],
  },
  {
    id: "de",
    name: "German",
    native: "Deutsch",
    tests: [
      { id: "testdaf", name: "TestDaF", full: "Test Deutsch als Fremdsprache", launched: false },
      {
        id: "goethe",
        name: "Goethe-Zertifikat",
        full: "Goethe-Institut certificates A1 to C2",
        launched: false,
      },
    ],
  },
  {
    id: "es",
    name: "Spanish",
    native: "Español",
    tests: [
      {
        id: "dele",
        name: "DELE",
        full: "Diplomas de Español como Lengua Extranjera",
        launched: false,
      },
      {
        id: "siele",
        name: "SIELE",
        full: "Servicio Internacional de Evaluación de la Lengua Española",
        launched: false,
      },
    ],
  },
];

/** The dashboard opens only for a test that belongs to the chosen language. */
export function findWorkspace(
  languages: Language[],
  languageId: string | null,
  testId: string | null,
): Workspace | null {
  const language = languages.find((l) => l.id === languageId);
  const test = language?.tests.find((t) => t.id === testId);
  return language && test ? { language, test } : null;
}

const slug = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Adds a language with no tests yet; a blank or already listed name changes nothing. */
export function addLanguage(languages: Language[], name: string, native = ""): Language[] {
  if (!slug(name) || languages.some((l) => same(l.name, name))) return languages;
  return [
    ...languages,
    { id: slug(name), name: name.trim(), native: native.trim() || name.trim(), tests: [] },
  ];
}

/** Adds a test to a language. New tests start as not launched until they have learners and content. */
export function addTest(
  languages: Language[],
  languageId: string,
  name: string,
  full = "",
): Language[] {
  return languages.map((l) =>
    l.id !== languageId || !slug(name) || l.tests.some((t) => same(t.name, name))
      ? l
      : {
          ...l,
          tests: [
            ...l.tests,
            {
              id: `${l.id}-${slug(name)}`,
              name: name.trim(),
              full: full.trim() || `${l.name} language test`,
              launched: false,
            },
          ],
        },
  );
}
