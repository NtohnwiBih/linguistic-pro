import { listeningAnswerError, questionPart } from './rules';
import { testTwoKey, testTwoPrompts, testTwoTranscripts } from './test-two-data';

export type TestId = '01' | '02';
export function getAnswerKey(testId: TestId = '01') { return testId === '02' ? testTwoKey : answerKey; }
export function getQuestionPrompts(testId: TestId = '01') { return testId === '02' ? testTwoPrompts : questionPrompts; }

/** Accepted answers per question; first entry is the model answer shown to learners. */
export const answerKey: Record<number, string[]> = {
  1: ['Alex Morgan'], 2: ['24 Green Road'], 3: ['BS1 4QF'], 4: ['07700900123', '07700 900123', '07700 900 123'], 5: ['teacher'], 6: ['monthly', 'monthly membership'],
  7: ['6.30', '6:30', '6.30 am', '6:30 am', '6.30am', '6:30am'], 8: ['10', '10 pm', '10pm', '10 o\'clock', '10.00', '10:00'], 9: ['20', 'twenty'], 10: ['fitness assessment'],
  11: ['A'], 12: ['B'], 13: ['C'], 14: ['A'], 15: ['C'], 16: ['F'],
  17: ['volunteers'], 18: ['45', 'forty-five'], 19: ['sunset'], 20: ['lead', 'a lead'],
  21: ['B'], 22: ['A'], 23: ['C'], 24: ['A'], 25: ['B'], 26: ['C'], 27: ['D'],
  28: ['pilot study'], 29: ['data'], 30: ['written report', 'report'],
  31: ['temperature'], 32: ['vegetables'], 33: ['mental health'], 34: ['water'], 35: ['soil'], 36: ['committee'], 37: ['equipment'],
  38: ['car park', 'carpark'], 39: ['insurance'], 40: ['harvest festival'],
};

export const questionPrompts: Record<number, string> = {
  1: 'Form: Full name', 2: 'Form: Address', 3: 'Form: Postcode', 4: 'Form: Contact number', 5: 'Form: Occupation', 6: 'Form: Membership plan',
  7: 'The swimming pool opens at ___ on weekdays.', 8: 'The gym closes at ___ in the evening.', 9: 'The yoga studio can accommodate ___ people.', 10: 'Members receive a free ___.',
  11: 'Who was the park originally created for? A Local factory workers B University students C Families with children',
  12: 'Which event attracts the most visitors? A The food festival B The summer concert C The craft market',
  13: 'Where can visitors hire bicycles? A By the lake B At the café C At the main entrance',
  14: 'Map label (A–G): Café', 15: 'Map label (A–G): Children’s playground', 16: 'Map label (A–G): Boat house',
  17: 'The garden is maintained by ___.', 18: 'A guided tour lasts approximately ___ minutes.', 19: 'The park closes at ___.', 20: 'Dogs must be kept on ___.',
  21: 'Why did the students choose travel habits? A It was a new topic B Data was easy to collect C The tutor suggested it',
  22: 'How will they collect their data? A An online survey B Face-to-face interviews C Direct observation',
  23: 'What is their main concern? A Finishing the report B Finding suitable software C Getting enough responses',
  24: 'Matching (A Anna, B Ben, C Clara, D David, E Emma, F Felix, G Grace): Design the questionnaire', 25: 'Matching: Collect responses', 26: 'Matching: Analyse the results', 27: 'Matching: Prepare the presentation',
  28: 'Flow-chart: Run a ___', 29: 'Flow-chart: Collect the ___', 30: 'Flow-chart: Produce a ___',
  31: 'Gardens can lower the surrounding ___.', 32: 'Residents have access to fresh ___.', 33: 'Gardening can improve ___.', 34: 'A reliable supply of ___ is essential.',
  35: 'Preparation: find a suitable site and test the ___', 36: 'Organisation: form a local ___', 37: 'Funding: raise money to buy ___',
  38: 'One garden was built on a former ___.', 39: 'Participants felt a stronger sense of belonging, although the cost of ___ was a challenge.', 40: 'The garden now holds an annual ___.',
};

export const transcripts = [
  "Hello, I'd like to join the sports centre. Certainly. May I have your name? It's Alex Morgan. And your address? Number 24, Green Road. What is your postcode? It's BS1 4QF. And a contact number? 07700900123. What do you do? I'm a teacher. Now, which membership would you like? The monthly membership, please. And your preferred activity? Swimming. When would you like to start? The 15th of September. How did you hear about us? Through a friend. Finally, how would you like to pay? By credit card. Thank you. Now, some information about the facilities. The pool opens at 6.30 in the morning on weekdays. The gym closes at 10 in the evening. The yoga studio holds 20 people. The monthly membership includes a free fitness assessment.",
  "Welcome to Riverside Park. The park was originally created for local factory workers, although today everyone is welcome. Our busiest event is the summer concert, not the food festival. Bicycle hire is available at the main entrance. Let's look at your map. With north at the top, the cafe is in area A, in the northwest. The children's playground is area C, in the northeast. The boathouse is area F, by the lake in the southeast. The garden is maintained by volunteers. A guided tour takes approximately 45 minutes. The park closes at sunset. Remember that dogs must be kept on a lead.",
  "What will you research? We chose student travel habits because we could collect data easily. We considered food waste, but another group was doing it. We will use an online survey. Our main concern is getting enough responses. Now, who will do each task? Anna will design the questionnaire. Ben will collect responses. Clara will analyse the results, and David will prepare the presentation. Our first step is to identify the research question. Then we will run a pilot study with a small group. After that, we will collect the data. Finally, we will produce a written report.",
  "Urban gardens offer several advantages. They can lower the surrounding temperature. They also give residents access to fresh vegetables. Research suggests that gardening improves mental health. Successful gardens need reliable water supplies. The first stage is to find a suitable site. The second stage is to test the soil. Next, form a local committee. Then raise funds to buy equipment. Long-term success depends on community involvement. In one case study, a garden was established on a former car park. It attracted over 50 regular volunteers. Participants reported a stronger sense of belonging. An important challenge was the cost of insurance. The local council offered practical advice. Each year, the garden now holds a harvest festival.",
];

function normalise(value: string, question: number) {
  const text = value.toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ').trim();
  return question === 3 || question === 4 ? text.replace(/\s/g, '') : text;
}
export function isCorrect(question: number, answer: string | undefined, testId: TestId = '01') {
  if (!answer?.trim() || listeningAnswerError(question, answer)) return false;
  const given = normalise(answer, question);
  return (getAnswerKey(testId)[question] ?? []).some((a) => normalise(a, question) === given);
}
export function missedQuestions(answers: Record<number, string>, testId: TestId = '01') {
  return Array.from({ length: 40 }, (_, i) => i + 1).filter((n) => !isCorrect(n, answers[n], testId));
}
export function explanationContext(question: number, answer: string, testId: TestId = '01') {
  return { question, part: questionPart(question) + 1, prompt: getQuestionPrompts(testId)[question] ?? '', learnerAnswer: answer.trim() || '(left blank)', correctAnswer: getAnswerKey(testId)[question]?.[0] ?? '', transcript: (testId === '02' ? testTwoTranscripts : transcripts)[questionPart(question)] ?? '' };
}
