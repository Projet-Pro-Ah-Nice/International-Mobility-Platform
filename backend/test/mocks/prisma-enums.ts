export const Role = { STUDENT: "STUDENT", ADMIN: "ADMIN" } as const;

export const Continent = {
  EUROPE: "EUROPE",
  ASIA: "ASIA",
  AFRICA: "AFRICA",
  NORTH_AMERICA: "NORTH_AMERICA",
  SOUTH_AMERICA: "SOUTH_AMERICA",
  OCEANIA: "OCEANIA",
} as const;

export const CefrLevel = {
  A2: "A2",
  B1: "B1",
  B2: "B2",
  C1: "C1",
  C2: "C2",
} as const;

export const EnglishTest = { TOEIC: "TOEIC", IELTS: "IELTS" } as const;

export const StayPeriod = {
  AUTUMN_SEMESTER: "AUTUMN_SEMESTER",
  SPRING_SEMESTER: "SPRING_SEMESTER",
  FULL_YEAR: "FULL_YEAR",
} as const;
