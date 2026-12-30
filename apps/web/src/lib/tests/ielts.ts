import part1Audio from "@/assets/listening_part1_conversation.mp3.asset.json";
import part2Audio from "@/assets/listening_part2_museum.mp3.asset.json";
import type { ObjectiveSection, Option, SpeakingSection, TestDef, WritingSection } from "./types";

const tfng = (
  answer: "TRUE" | "FALSE" | "NOT GIVEN",
  why: Record<"TRUE" | "FALSE" | "NOT GIVEN", string>,
): { options: Option[]; answer: string } => ({
  answer,
  options: (["TRUE", "FALSE", "NOT GIVEN"] as const).map((key) => ({
    key,
    text: key,
    why: why[key],
  })),
});

const listening: ObjectiveSection = {
  kind: "Listening",
  minutes: 15,
  standard: "4 parts · 40 questions · about 30 minutes. You hear each recording once only.",
  sample: "This sample has 2 parts and 10 questions.",
  parts: [
    {
      title: "Part 1",
      audio: part1Audio.url,
      context:
        "A telephone conversation between a caller and a leisure centre receptionist about a swimming course.",
      text: [
        "RECEPTIONIST: Good morning, Riverside Leisure Centre. How can I help?",
        "CALLER: Hi, I'd like to book a place on one of your adult swimming courses.",
        "RECEPTIONIST: Of course. Can I take your name?",
        "CALLER: It's Hannah Okoro. That's O-K-O-R-O.",
        "RECEPTIONIST: Thanks. And which level are you interested in? We have beginner, improver and advanced.",
        "CALLER: Well, I can swim a little, so not beginner. I think improver would suit me. Advanced sounds too ambitious.",
        "RECEPTIONIST: Fine. The improver course runs on Tuesdays and Thursdays. Tuesday's class is full, I'm afraid, but there's space on Thursday.",
        "CALLER: Thursday works. What time does it start?",
        "RECEPTIONIST: It used to be at 6.30, but from this term it starts at 7.15 in the evening and lasts 45 minutes.",
        "CALLER: Great. And how much is it?",
        "RECEPTIONIST: The full course is £84 for ten weeks. If you're a member it's £70.",
        "CALLER: I'm not a member, so the full price, then.",
        "RECEPTIONIST: Right. One more thing: please bring a padlock for the lockers. We provide towels, but not locks.",
      ],
      groups: [
        {
          instructions:
            "Questions 1–5. Complete the booking form. Write ONE WORD AND/OR A NUMBER for each answer.",
          questions: [
            {
              kind: "gap",
              n: 1,
              skill: "Form completion",
              prompt: "Surname: ____",
              accept: ["okoro"],
              why: "The caller spells her surname: O-K-O-R-O.",
              trap: "Names are spelt out letter by letter, and a single wrong letter loses the mark.",
              tip: "Write letters down as they are spelt and check them against what you heard before moving on.",
            },
            {
              kind: "gap",
              n: 2,
              skill: "Form completion",
              prompt: "Course level: ____",
              accept: ["improver"],
              why: "She rules out beginner and advanced and says improver would suit her.",
              trap: "Beginner and advanced are both mentioned, but only to be rejected.",
              tip: "Wait for the speaker's final choice. Options mentioned first are often distractors.",
            },
            {
              kind: "gap",
              n: 3,
              skill: "Form completion",
              prompt: "Day of class: ____",
              accept: ["thursday", "thursdays"],
              why: "Tuesday's class is full, so she takes the Thursday class.",
              trap: "Tuesday is heard first, but that class is full.",
              tip: "Listen for words like 'but' and 'I'm afraid': they usually cancel the option before them.",
            },
            {
              kind: "gap",
              n: 4,
              skill: "Form completion",
              prompt: "Start time: ____ pm",
              accept: ["7.15", "7:15", "715", "19.15", "19:15", "quarter past seven"],
              why: "The class 'used to be at 6.30', but now starts at 7.15.",
              trap: "6.30 is the old time and 45 is the length in minutes, not the start time.",
              tip: "When you hear 'used to', expect a correction. Note every number, then keep the one that answers the question.",
            },
            {
              kind: "gap",
              n: 5,
              skill: "Form completion",
              prompt: "Cost: £ ____",
              accept: ["84"],
              why: "She is not a member, so she pays the full price of £84.",
              trap: "£70 is the members' price, and she says she is not a member.",
              tip: "Prices often come in pairs. Check which condition applies to the speaker.",
            },
          ],
        },
      ],
    },
    {
      title: "Part 2",
      audio: part2Audio.url,
      context: "A museum guide welcomes visitors and describes a new part of the building.",
      text: [
        "Welcome to the Harbour Museum. Before you explore, a few words about our new east wing, which opened last spring. Many visitors assume it was built to hold our growing ship collection, but in fact the ships remain in the main hall. The wing was designed for something we never had before: a space where school groups can handle objects and take part in workshops.",
        "The building itself has attracted attention. The architect originally wanted glass walls facing the water, but the cost was too high, and brick was ruled out because it would not match the old warehouse. In the end the outside was covered in recycled timber taken from the old pier. You can still see the marks left by the ropes.",
        "Now, a word about today. The café on the ground floor is closed for repairs, so drinks are only available from the kiosk beside the entrance. The rooftop terrace is open, although it has no refreshments.",
        "Guided tours leave from the anchor statue every hour, and the last one starts at four o'clock. If you want to see the map room, you will need to collect a free ticket from the information desk, because only twenty people are allowed in at a time.",
      ],
      groups: [
        {
          instructions: "Questions 6–8. Choose the correct letter, A, B or C.",
          questions: [
            {
              kind: "choice",
              n: 6,
              skill: "Multiple choice",
              prompt: "The east wing was built mainly to",
              answer: "B",
              tip: "Phrases such as 'many people assume' or 'in fact' signal that the first idea is about to be corrected.",
              options: [
                {
                  key: "A",
                  text: "display more ships.",
                  why: "This is what 'many visitors assume', but the guide corrects it: the ships remain in the main hall.",
                },
                {
                  key: "B",
                  text: "give school groups a place for workshops.",
                  why: "The guide says the wing was designed as a space where school groups can handle objects and take part in workshops.",
                },
                {
                  key: "C",
                  text: "replace the main hall.",
                  why: "The main hall is still in use for the ships; nothing is said about replacing it.",
                },
              ],
            },
            {
              kind: "choice",
              n: 7,
              skill: "Multiple choice",
              prompt: "The outside of the new wing is made of",
              answer: "C",
              tip: "All three options are usually mentioned. Listen for which one was actually used, not planned or rejected.",
              options: [
                {
                  key: "A",
                  text: "glass.",
                  why: "Glass was the architect's first wish, but 'the cost was too high'.",
                },
                {
                  key: "B",
                  text: "brick.",
                  why: "Brick 'was ruled out' because it would not match the old warehouse.",
                },
                {
                  key: "C",
                  text: "recycled timber.",
                  why: "'In the end the outside was covered in recycled timber taken from the old pier.'",
                },
              ],
            },
            {
              kind: "choice",
              n: 8,
              skill: "Multiple choice",
              prompt: "Today, visitors can buy drinks",
              answer: "B",
              tip: "Underline the key word in the question ('today') so you notice temporary changes.",
              options: [
                {
                  key: "A",
                  text: "in the ground-floor café.",
                  why: "The café is 'closed for repairs' today.",
                },
                {
                  key: "B",
                  text: "at the kiosk by the entrance.",
                  why: "Drinks are 'only available from the kiosk beside the entrance'.",
                },
                {
                  key: "C",
                  text: "on the rooftop terrace.",
                  why: "The terrace is open, but 'it has no refreshments'.",
                },
              ],
            },
          ],
        },
        {
          instructions:
            "Questions 9–10. Complete the sentences. Write ONE WORD OR A NUMBER for each answer.",
          questions: [
            {
              kind: "gap",
              n: 9,
              skill: "Sentence completion",
              prompt: "The last guided tour begins at ____ o'clock.",
              accept: ["four", "4"],
              why: "'The last one starts at four o'clock.'",
              trap: "Tours leave 'every hour', and 'twenty' refers to people in the map room, not a time.",
              tip: "Read the words after the gap ('o'clock') to predict that you need a time.",
            },
            {
              kind: "gap",
              n: 10,
              skill: "Sentence completion",
              prompt: "Visitors need a free ____ to enter the map room.",
              accept: ["ticket"],
              why: "Visitors must 'collect a free ticket from the information desk'.",
              trap: "The information desk is where you get it, not what you need.",
              tip: "The word before the gap ('free') is often repeated in the recording just before the answer.",
            },
          ],
        },
      ],
    },
  ],
};

const reading: ObjectiveSection = {
  kind: "Reading",
  minutes: 20,
  standard: "3 passages · 40 questions · 60 minutes, with no extra time to transfer answers.",
  sample: "This sample has 1 passage and 10 questions, the 20 minutes one passage should take.",
  parts: [
    {
      title: "Passage 1 · Bees in the city",
      context:
        "You should spend about 20 minutes on Questions 1–10, which are based on the passage.",
      text: [
        "A  Over the past two decades, beehives have appeared on the roofs of hotels, offices and even opera houses. City beekeeping began as a hobby for a few enthusiasts, but it is now promoted by companies and local councils as a simple way to help nature.",
        "B  The idea is appealing. Cities often contain a surprising variety of flowering plants in parks, gardens and along railway lines, and they are usually free from the pesticides sprayed on farmland. Several studies have found that hives in towns produce as much honey as rural hives, and sometimes more.",
        "C  However, ecologists have begun to question whether more hives are always a good thing. Honeybees are only one of many bee species, and most wild bees live alone rather than in colonies. A single hive can contain 50,000 honeybees, all collecting nectar and pollen from the same limited supply of flowers. Where hives are densely packed, researchers in several European cities have recorded fewer wild bees.",
        "D  Disease is a further concern. Honeybees kept close together pass infections to one another easily, and there is some evidence that these can spread to wild species visiting the same flowers. Inexperienced keepers may not recognise the signs of illness until a colony is already failing.",
        "E  None of this means that city hives should be removed. Experts suggest instead that the number of hives should be matched to the food available, and that people who want to help pollinators should first plant flowers. A window box of lavender, they point out, feeds bees of every kind, and asks far less of its owner than a hive does.",
      ],
      groups: [
        {
          instructions:
            "Questions 1–5. Do the following statements agree with the information in the passage? Choose TRUE if the statement agrees, FALSE if it contradicts the passage, or NOT GIVEN if there is no information on this.",
          questions: [
            {
              kind: "choice",
              n: 1,
              skill: "True / False / Not Given",
              prompt: "City beekeeping was first started by local councils.",
              tip: "Find the part of the passage about the same thing, then compare who or what did the action.",
              ...tfng("FALSE", {
                TRUE: "The passage says councils promote it now, not that they started it.",
                FALSE:
                  "Paragraph A says it 'began as a hobby for a few enthusiasts'; councils only promote it now, which contradicts the statement.",
                "NOT GIVEN":
                  "The passage does tell us how it began (as a hobby for enthusiasts), so the information is given.",
              }),
            },
            {
              kind: "choice",
              n: 2,
              skill: "True / False / Not Given",
              prompt: "Urban areas generally lack the chemicals that are used on farms.",
              tip: "Statements paraphrase the passage: 'chemicals used on farms' matches 'pesticides sprayed on farmland'.",
              ...tfng("TRUE", {
                TRUE: "Paragraph B says cities 'are usually free from the pesticides sprayed on farmland'.",
                FALSE: "Nothing contradicts this; paragraph B states it directly in other words.",
                "NOT GIVEN":
                  "Paragraph B covers this: 'usually free from the pesticides sprayed on farmland'.",
              }),
            },
            {
              kind: "choice",
              n: 3,
              skill: "True / False / Not Given",
              prompt: "Honey from city hives tastes better than honey from the countryside.",
              tip: "If you can find the topic but not the specific claim, the answer is NOT GIVEN. Don't use your own knowledge.",
              ...tfng("NOT GIVEN", {
                TRUE: "The passage compares how much honey is produced, never how it tastes.",
                FALSE:
                  "The passage does not say the taste is the same or worse; taste is not mentioned at all.",
                "NOT GIVEN":
                  "Paragraph B compares the amount of honey ('as much honey as rural hives'), but says nothing about taste.",
              }),
            },
            {
              kind: "choice",
              n: 4,
              skill: "True / False / Not Given",
              prompt: "Most wild bee species live in large colonies.",
              tip: "Watch quantity words such as 'most', 'all' and 'some': they are often where a statement goes wrong.",
              ...tfng("FALSE", {
                TRUE: "It is honeybees that live in colonies; the passage says the opposite about wild bees.",
                FALSE: "Paragraph C says 'most wild bees live alone rather than in colonies'.",
                "NOT GIVEN":
                  "Paragraph C gives this information directly, so it cannot be NOT GIVEN.",
              }),
            },
            {
              kind: "choice",
              n: 5,
              skill: "True / False / Not Given",
              prompt: "Researchers found fewer wild bees in places with many hives.",
              tip: "Match meaning, not words: 'densely packed' means 'many hives'.",
              ...tfng("TRUE", {
                TRUE: "Paragraph C: 'Where hives are densely packed, researchers ... have recorded fewer wild bees.'",
                FALSE: "The passage agrees with the statement rather than contradicting it.",
                "NOT GIVEN": "The finding is reported at the end of paragraph C.",
              }),
            },
          ],
        },
        {
          instructions: "Questions 6–8. Choose the correct letter, A, B or C.",
          questions: [
            {
              kind: "choice",
              n: 6,
              skill: "Multiple choice",
              prompt: "What is the main point of paragraph D?",
              answer: "B",
              tip: "For 'main point' questions, read the first sentence of the paragraph and check that your option covers the whole paragraph, not one detail.",
              options: [
                {
                  key: "A",
                  text: "Beginners should not be allowed to keep bees.",
                  why: "The paragraph says beginners may miss signs of illness, but it never says they should be banned. This goes further than the text.",
                },
                {
                  key: "B",
                  text: "Illness may pass from honeybees to wild bees.",
                  why: "The paragraph opens with 'Disease is a further concern' and says infections 'can spread to wild species'.",
                },
                {
                  key: "C",
                  text: "Wild bees bring infections into hives.",
                  why: "This reverses the direction: the passage describes disease spreading from honeybees to wild species.",
                },
              ],
            },
            {
              kind: "choice",
              n: 7,
              skill: "Multiple choice",
              prompt: "What do experts recommend?",
              answer: "B",
              tip: "Find the reporting verb ('experts suggest') and read what follows it closely.",
              options: [
                {
                  key: "A",
                  text: "Taking hives out of cities.",
                  why: "Paragraph E begins: 'None of this means that city hives should be removed.'",
                },
                {
                  key: "B",
                  text: "Keeping only as many hives as there is food for.",
                  why: "'Experts suggest ... the number of hives should be matched to the food available.'",
                },
                {
                  key: "C",
                  text: "Placing hives only on rooftops.",
                  why: "Rooftops are mentioned in paragraph A as where hives are found, not as a recommendation.",
                },
              ],
            },
            {
              kind: "choice",
              n: 8,
              skill: "Multiple choice",
              prompt: "The writer mentions a window box of lavender to show that",
              answer: "A",
              tip: "Ask why the writer included the example, not what the example is.",
              options: [
                {
                  key: "A",
                  text: "helping bees can be simple.",
                  why: "It 'feeds bees of every kind, and asks far less of its owner than a hive does'.",
                },
                {
                  key: "B",
                  text: "lavender produces the best honey.",
                  why: "Honey quality is never discussed; lavender is only an example of an easy plant to grow.",
                },
                {
                  key: "C",
                  text: "hives need very little attention.",
                  why: "The opposite is implied: the window box needs far less work than a hive.",
                },
              ],
            },
          ],
        },
        {
          instructions:
            "Questions 9–10. Complete the sentences. Choose NO MORE THAN TWO WORDS AND/OR A NUMBER from the passage for each answer.",
          questions: [
            {
              kind: "gap",
              n: 9,
              skill: "Sentence completion",
              prompt: "One hive may hold as many as ____ honeybees.",
              accept: ["50,000", "50000", "50 000"],
              why: "Paragraph C: 'A single hive can contain 50,000 honeybees.'",
              trap: "The answer must be copied from the passage exactly, and it must be a number here.",
              tip: "Scan for numbers when the gap is followed by something countable.",
            },
            {
              kind: "gap",
              n: 10,
              skill: "Sentence completion",
              prompt:
                "People who want to support pollinators are advised to ____ before getting a hive.",
              accept: ["plant flowers"],
              why: "Paragraph E: people 'should first plant flowers'.",
              trap: "Answers must use the passage's own words and stay within the two-word limit.",
              tip: "Check the word limit and that the finished sentence is grammatical.",
            },
          ],
        },
      ],
    },
  ],
};

const writing: WritingSection = {
  kind: "Writing",
  minutes: 60,
  standard: "2 tasks · 60 minutes. Task 2 counts twice as much as Task 1.",
  sample: "This is the full Academic Writing format.",
  tasks: [
    {
      id: "task1",
      title: "Task 1",
      minutes: 20,
      minWords: 150,
      prompt: [
        "You should spend about 20 minutes on this task.",
        "The table below shows the percentage of households with internet access in three countries between 2005 and 2020.",
        "Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
        "Write at least 150 words.",
      ],
      table: {
        caption: "Households with internet access (%)",
        head: ["Country", "2005", "2010", "2015", "2020"],
        rows: [
          ["Northland", "48", "67", "82", "94"],
          ["Eastmark", "21", "39", "66", "88"],
          ["Southvale", "9", "17", "35", "61"],
        ],
      },
      model: [
        "The table compares the proportion of households with internet access in Northland, Eastmark and Southvale at five-year intervals from 2005 to 2020.",
        "Overall, access rose steadily in all three countries. Northland had the highest figures throughout, while Southvale remained the lowest, although the gap between the countries narrowed considerably by the end of the period.",
        "In 2005, almost half of households in Northland (48%) were online, more than twice the figure for Eastmark (21%) and over five times that of Southvale (9%). Northland's figure then climbed to 67% in 2010 and 82% in 2015, before reaching 94% in 2020.",
        "Eastmark saw the most dramatic growth. Its figure nearly doubled to 39% by 2010 and then rose sharply to 66% in 2015 and 88% in 2020, finishing only six percentage points behind Northland. Southvale started from a much lower base and grew slowly at first, reaching just 17% in 2010, but access then roughly doubled every five years to stand at 61% in 2020.",
      ],
      tips: [
        "Write an overview of the main trends before the detail; without one you cannot score above band 5 for Task Achievement.",
        "Group figures and compare them. Do not list every number in order.",
        "Report only what the table shows. Do not explain why the changes happened.",
      ],
    },
    {
      id: "task2",
      title: "Task 2",
      minutes: 40,
      minWords: 250,
      prompt: [
        "You should spend about 40 minutes on this task.",
        "Some people think that governments should spend money on improving public transport rather than building new roads.",
        "To what extent do you agree or disagree?",
        "Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.",
      ],
      model: [
        "As cities grow, governments must decide how to keep people moving. While new roads are sometimes necessary, I largely agree that public money is better spent on public transport.",
        "The main reason is that new roads rarely solve congestion for long. When a road is widened, driving becomes more attractive, so more people choose to travel by car and the extra space soon fills up. A train or bus line, by contrast, can carry far more passengers in the same space. A single metro line can move tens of thousands of people an hour, which no motorway can match.",
        "Investment in public transport also brings wider benefits. Fewer cars mean cleaner air and lower carbon emissions, and reliable buses and trains give people who cannot drive, such as the elderly and teenagers, access to work and education. In my own city, a new tram line reduced journey times to the centre and encouraged shops and cafés to open along its route.",
        "That said, roads cannot be ignored altogether. Rural areas with small populations cannot support frequent bus services, and goods still need to be delivered by lorry. In such places, maintaining and occasionally extending the road network remains essential.",
        "In conclusion, although some spending on roads will always be needed, especially outside cities, I believe that the bulk of transport budgets should go to public transport, because it moves more people, more cleanly and more fairly.",
      ],
      tips: [
        "Answer the exact question: state how far you agree in the introduction and keep to that position throughout.",
        "Give each body paragraph one main idea, then explain it and support it with an example.",
        "Leave three or four minutes to check articles, verb endings and spelling.",
      ],
    },
  ],
};

const speaking: SpeakingSection = {
  kind: "Speaking",
  minutes: 14,
  standard: "3 parts · 11 to 14 minutes · a face-to-face interview with an examiner.",
  sample: "This is the full format, with fewer questions in Parts 1 and 3.",
  parts: [
    {
      id: "p1",
      title: "Part 1 · Introduction and interview",
      intro:
        "The examiner asks general questions about familiar topics. Answer in two or three sentences.",
      questions: [
        "Let's talk about where you live. Do you live in a house or an apartment?",
        "What do you like most about your neighbourhood?",
        "Would you like to move somewhere else in the future?",
      ],
      prepSeconds: 0,
      seconds: 25,
      sample:
        "I live in a small apartment on the third floor of an older building. It isn't very big, but it gets a lot of light in the mornings, which I really appreciate, and it's only ten minutes from where I work.",
      tips: [
        "Give a direct answer, then add a reason or a detail.",
        "Avoid one-word answers and memorised speeches.",
      ],
    },
    {
      id: "p2",
      title: "Part 2 · Long turn",
      intro:
        "You have one minute to prepare and may make notes. Then speak for one to two minutes.",
      questions: ["Describe a skill you learned that you found difficult."],
      cue: {
        topic: "Describe a skill you learned that you found difficult.",
        points: [
          "what the skill was",
          "when and why you learned it",
          "who helped you",
          "and explain why it was difficult for you",
        ],
      },
      prepSeconds: 60,
      seconds: 120,
      sample:
        "I'd like to talk about learning to drive, which I did two years ago when I started a job outside the city. My uncle offered to teach me at weekends... What made it hard was doing several things at once: watching the mirrors, changing gear and reading the road. Looking back, I'm glad I kept going, because it has given me a great deal of independence.",
      tips: [
        "Use the minute to note one or two words for each bullet point.",
        "Keep talking until the examiner stops you; covering every bullet helps you reach two minutes.",
      ],
    },
    {
      id: "p3",
      title: "Part 3 · Discussion",
      intro:
        "The examiner asks more abstract questions linked to Part 2. Develop your answers with reasons and examples.",
      questions: [
        "Why do some adults find it harder than children to learn new skills?",
        "Do you think schools should teach more practical skills?",
      ],
      prepSeconds: 0,
      seconds: 50,
      sample:
        "I think there are two main reasons. Firstly, adults have far less free time, so they practise less often. Secondly, they tend to be more afraid of making mistakes in front of others, whereas children simply try again. That said, adults are usually better at planning how to learn.",
      tips: [
        "Give an opinion, a reason and an example, and compare different groups or times.",
        "It is fine to pause briefly: say 'That's an interesting question' while you think.",
      ],
    },
  ],
};

export const tests: TestDef[] = [
  {
    id: "listening",
    name: "Listening practice test",
    blurb: "Form completion, multiple choice and sentence completion.",
    mock: false,
    sections: [listening],
  },
  {
    id: "reading",
    name: "Reading practice test",
    blurb: "True / False / Not Given, multiple choice and sentence completion.",
    mock: false,
    sections: [reading],
  },
  {
    id: "writing",
    name: "Writing practice test",
    blurb: "Task 1 report and Task 2 essay.",
    mock: false,
    sections: [writing],
  },
  {
    id: "speaking",
    name: "Speaking practice test",
    blurb: "Interview, long turn and discussion.",
    mock: false,
    sections: [speaking],
  },
  {
    id: "mock",
    name: "Weekly mock exam",
    blurb: "All four sections in exam order and under exam conditions.",
    mock: true,
    sections: [listening, reading, writing, speaking],
  },
];
export const findTest = (id: string) => tests.find((t) => t.id === id);
