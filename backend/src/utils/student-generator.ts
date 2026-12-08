import type { Prisma } from "../generated/prisma/client.js";
import { CefrLevel, EnglishTest, Role } from "../generated/prisma/enums.js";
import { clamp, roundTo } from "./math.js";
import { SeededRandom } from "./random.js";

export interface Names {
  firstNames: string[];
  lastNames: string[];
}

export interface DestinationProfile {
  id: number;
  minGpa: number;
  minEnglishLevel: CefrLevel;
}

interface Distribution {
  mean: number;
  deviation: number;
  min: number;
  max: number;
  step: number;
}

export interface Scenario {
  englishShift: number;
  popularityFocus: number;
}

export const SCENARIOS = {
  balanced: { englishShift: 0, popularityFocus: 1 },
  "weak-english": { englishShift: -1.2, popularityFocus: 1 },
  oversubscribed: { englishShift: 0, popularityFocus: 3 },
} satisfies Record<string, Scenario>;

export type ScenarioName = keyof typeof SCENARIOS;

export interface GeneratorOptions {
  seed: number;
  scenario: ScenarioName;
  count: number;
  names: Names;
  destinations: DestinationProfile[];
}

export interface GeneratedStudent {
  password: string;
  user: Omit<Prisma.UserCreateInput, "passwordHash">;
}

export const STUDENT_COUNT = 1000;
export const WISH_COUNT = 5;

const EMAIL_DOMAIN = "etudiant.example";
const PASSWORD_LENGTH = 12;
const PASSWORD_CHARACTERS =
  "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789".split("");

const GPA: Distribution = {
  mean: 2.9,
  deviation: 0.45,
  min: 0,
  max: 4,
  step: 0.01,
};
const TOEIC: Distribution = {
  mean: 760,
  deviation: 120,
  min: 10,
  max: 990,
  step: 5,
};
const IELTS: Distribution = {
  mean: 6.5,
  deviation: 0.8,
  min: 0,
  max: 9,
  step: 0.5,
};
const ASSOCIATIVE: Distribution = {
  mean: 45,
  deviation: 20,
  min: 0,
  max: 100,
  step: 1,
};
const IELTS_SHARE = 0.3;

const LEVEL_WEIGHT = { gpa: 0.7, english: 0.4, associative: 0.2 };

const OUT_OF_REACH_WEIGHT = 0.25;

const CEFR_ORDER: CefrLevel[] = ["A2", "B1", "B2", "C1", "C2"];

const CEFR_THRESHOLDS: Record<EnglishTest, [CefrLevel, number][]> = {
  TOEIC: [
    ["C1", 945],
    ["B2", 785],
    ["B1", 550],
    ["A2", 225],
  ],
  IELTS: [
    ["C2", 8.5],
    ["C1", 7],
    ["B2", 5.5],
    ["B1", 4],
  ],
};

const draw = (distribution: Distribution, zScore: number): number =>
  clamp(
    roundTo(
      distribution.mean + distribution.deviation * zScore,
      distribution.step,
    ),
    distribution.min,
    distribution.max,
  );

const correlatedZ = (
  random: SeededRandom,
  level: number,
  weight: number,
): number => weight * level + Math.sqrt(1 - weight ** 2) * random.gaussian();

export function toCefrLevel(
  test: EnglishTest,
  score: number,
): CefrLevel | null {
  const reached = CEFR_THRESHOLDS[test].find(([, minimum]) => score >= minimum);
  return reached ? reached[0] : null;
}

function meetsRequirements(
  destination: DestinationProfile,
  gpa: number,
  englishLevel: CefrLevel | null,
): boolean {
  const englishRank = englishLevel ? CEFR_ORDER.indexOf(englishLevel) : -1;
  return (
    gpa >= destination.minGpa &&
    englishRank >= CEFR_ORDER.indexOf(destination.minEnglishLevel)
  );
}

function emailFor(
  firstName: string,
  lastName: string,
  taken: Set<string>,
): string {
  const slug = `${firstName}.${lastName}`
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z.]/g, "");
  let email = `${slug}@${EMAIL_DOMAIN}`;
  for (let suffix = 2; taken.has(email); suffix++)
    email = `${slug}${suffix}@${EMAIL_DOMAIN}`;
  taken.add(email);
  return email;
}

const generatePassword = (random: SeededRandom): string =>
  Array.from({ length: PASSWORD_LENGTH }, () =>
    random.pick(PASSWORD_CHARACTERS),
  ).join("");

export function generateStudents(
  options: GeneratorOptions,
): GeneratedStudent[] {
  if (options.destinations.length < WISH_COUNT)
    throw new Error(
      `Au moins ${WISH_COUNT} destinations sont nécessaires pour générer les vœux (${options.destinations.length} en base).`,
    );

  const random = new SeededRandom(options.seed);
  const scenario: Scenario = SCENARIOS[options.scenario];
  const appeal = new Map(
    options.destinations.map((destination) => [
      destination.id,
      random.gaussian() + 0.5 * destination.minGpa,
    ]),
  );
  const takenEmails = new Set<string>();

  return Array.from({ length: options.count }, () => {
    const level = random.gaussian();
    const englishTest =
      random.next() < IELTS_SHARE ? EnglishTest.IELTS : EnglishTest.TOEIC;
    const gpa = draw(GPA, correlatedZ(random, level, LEVEL_WEIGHT.gpa));
    const englishScore = draw(
      englishTest === EnglishTest.IELTS ? IELTS : TOEIC,
      correlatedZ(random, level, LEVEL_WEIGHT.english) + scenario.englishShift,
    );
    const associativeScore = draw(
      ASSOCIATIVE,
      correlatedZ(random, level, LEVEL_WEIGHT.associative),
    );
    const englishLevel = toCefrLevel(englishTest, englishScore);

    const wishes = random.sampleWeighted(
      options.destinations,
      (destination) =>
        Math.exp(scenario.popularityFocus * (appeal.get(destination.id) ?? 0)) *
        (meetsRequirements(destination, gpa, englishLevel)
          ? 1
          : OUT_OF_REACH_WEIGHT),
      WISH_COUNT,
    );

    const firstName = random.pick(options.names.firstNames);
    const lastName = random.pick(options.names.lastNames);

    const user = {
      email: emailFor(firstName, lastName, takenEmails),
      role: Role.STUDENT,
      student: {
        create: {
          name: firstName,
          surname: lastName,
          gpa,
          englishTest,
          englishScore,
          associativeScore,
          wishes: {
            create: wishes.map((destination, index) => ({
              rank: index + 1,
              destination: { connect: { id: destination.id } },
            })),
          },
        },
      },
    };
    return { password: generatePassword(random), user };
  });
}
