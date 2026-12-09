import {
  generateStudents,
  toCefrLevel,
  WISH_COUNT,
  type DestinationProfile,
  type GeneratorOptions,
} from "../../src/utils/student-generator.js";

const destinations: DestinationProfile[] = Array.from(
  { length: 20 },
  (_, index) => ({
    id: index + 1,
    minGpa: (index % 5) * 0.8,
    minEnglishLevel: index % 2 === 0 ? "B2" : "C1",
  }),
);

const options: GeneratorOptions = {
  seed: 42,
  scenario: "balanced",
  count: 1000,
  names: { firstNames: ["Léa", "Hugo"], lastNames: ["Martin", "Durand"] },
  destinations,
};

const studentsOf = (generatorOptions: GeneratorOptions) =>
  generateStudents(generatorOptions).map(({ password, user }) => ({
    password,
    email: user.email,
    ...user.student!.create!,
  }));

const mean = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

describe("generateStudents", () => {
  it("is reproducible with the same seed", () => {
    expect(generateStudents(options)).toEqual(generateStudents(options));
    expect(generateStudents({ ...options, seed: 43 })).not.toEqual(
      generateStudents(options),
    );
  });

  it("generates valid profiles with unique emails", () => {
    const students = studentsOf(options);
    expect(students).toHaveLength(1000);
    expect(new Set(students.map((student) => student.email)).size).toBe(1000);

    for (const student of students) {
      expect(student.gpa).toBeGreaterThanOrEqual(0);
      expect(student.gpa).toBeLessThanOrEqual(4);
      expect(student.associativeScore).toBeGreaterThanOrEqual(0);
      expect(student.associativeScore).toBeLessThanOrEqual(100);
      const maxScore = student.englishTest === "TOEIC" ? 990 : 9;
      expect(student.englishScore).toBeLessThanOrEqual(maxScore);
    }
  });

  it("generates a different 12-character password per student", () => {
    const passwords = studentsOf(options).map((student) => student.password);
    expect(passwords.every((password) => password.length === 12)).toBe(true);
    expect(new Set(passwords).size).toBe(passwords.length);
  });

  it("gives each student 5 distinct ordered wishes", () => {
    for (const student of studentsOf(options)) {
      const wishes = student.wishes!.create as {
        rank: number;
        destination: { connect: { id: number } };
      }[];
      expect(wishes.map((wish) => wish.rank)).toEqual([1, 2, 3, 4, 5]);
      const ids = wishes.map((wish) => wish.destination.connect.id);
      expect(new Set(ids).size).toBe(WISH_COUNT);
    }
  });

  it("lowers English scores in the weak-english scenario", () => {
    const toeicMean = (generatorOptions: GeneratorOptions) =>
      mean(
        studentsOf(generatorOptions)
          .filter((student) => student.englishTest === "TOEIC")
          .map((student) => student.englishScore),
      );
    expect(toeicMean({ ...options, scenario: "weak-english" })).toBeLessThan(
      toeicMean(options) - 100,
    );
  });

  it("refuses to run with fewer destinations than wishes", () => {
    expect(() =>
      generateStudents({ ...options, destinations: destinations.slice(0, 4) }),
    ).toThrow();
  });
});

describe("toCefrLevel", () => {
  it("maps official score thresholds", () => {
    expect(toCefrLevel("TOEIC", 785)).toBe("B2");
    expect(toCefrLevel("TOEIC", 780)).toBe("B1");
    expect(toCefrLevel("IELTS", 7)).toBe("C1");
    expect(toCefrLevel("IELTS", 3.5)).toBeNull();
  });
});
