import { readFile } from "node:fs/promises";
import { Logger } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { hashPassword } from "./password.js";
import {
  generateStudents,
  SCENARIOS,
  STUDENT_COUNT,
  type Names,
  type ScenarioName,
} from "./student-generator.js";

const NAMES_FILE = new URL("../../data/names.json", import.meta.url);
const DEFAULT_SEED = 2026;
const DEFAULT_SCENARIO: ScenarioName = "balanced";

const logger = new Logger("PopulateStudents");

export async function populateStudents(prisma: PrismaService): Promise<void> {
  const existingCount = await prisma.student.count();
  if (existingCount > 0) {
    logger.log(`${existingCount} students already stored, generation ignored.`);
    return;
  }

  const seed = readSeed();
  const scenario = readScenario();
  const students = generateStudents({
    seed,
    scenario,
    count: STUDENT_COUNT,
    names: await readNames(),
    destinations: await prisma.destination.findMany({
      select: { id: true, minGpa: true, minEnglishLevel: true },
      orderBy: { id: "asc" },
    }),
  });
  const users = await Promise.all(
    students.map(async ({ password, user }) => ({
      ...user,
      passwordHash: await hashPassword(password),
    })),
  );

  await prisma.$transaction(users.map((data) => prisma.user.create({ data })));
  logger.log(
    `${users.length} students generated (seed ${seed}, scenario ${scenario}).`,
  );
}

function readSeed(): number {
  const value = process.env.STUDENT_SEED;
  if (!value) return DEFAULT_SEED;
  const seed = Number(value);
  if (!Number.isInteger(seed))
    throw new Error(`STUDENT_SEED must be a number (received : "${value}").`);
  return seed;
}

function readScenario(): ScenarioName {
  const value = process.env.STUDENT_SCENARIO || DEFAULT_SCENARIO;
  if (!Object.hasOwn(SCENARIOS, value))
    throw new Error(
      `STUDENT_SCENARIO inconnu : "${value}". Possible values : ${Object.keys(SCENARIOS).join(", ")}.`,
    );
  return value as ScenarioName;
}

async function readNames(): Promise<Names> {
  const names = JSON.parse(await readFile(NAMES_FILE, "utf-8")) as Names;
  if (!names.firstNames?.length || !names.lastNames?.length)
    throw new Error(
      `${NAMES_FILE.pathname} : lists "firstNames" and "lastNames" are required.`,
    );
  return names;
}
