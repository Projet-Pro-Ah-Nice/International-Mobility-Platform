import { parseDestination } from "../../src/utils/destination-parser.js";

const raw = {
  name: "Université de Hof",
  city: "Hof",
  country: "Allemagne",
  continent: "EUROPE",
  latitude: "50.3167",
  longitude: "11.9167",
  description: "Une université.",
  taughtDomains: "Fouille de données, Développement web",
  teachingLanguages: "Anglais",
  localLife: "",
  monthlyHousing: "539",
  monthlyFood: "216",
  monthlyTransport: "43.1",
  monthlyTotal: "798.1",
  currency: "EUR",
  seats: "16",
  minGpa: "0",
  minEnglishLevel: "B2",
  stayDurationMonths: "12",
  period: "FULL_YEAR",
  fees: "",
  photos: [
    {
      url: "https://example.org/a.jpg",
      altText: "Photo",
      isDecorative: false,
      author: "Auteur",
      license: "CC BY 4.0",
      licenseUrl: "",
      sourceUrl: "https://example.org/a",
    },
  ],
  _id: "9e5420f",
  updatedAt: 1796249519243,
};

describe("parseDestination", () => {
  it("converts an exported item to the Prisma create input", () => {
    const { data, errors } = parseDestination(raw);
    expect(errors).toEqual([]);
    expect(data).toMatchObject({
      latitude: 50.3167,
      seats: 16,
      fees: null,
      monthlyTransport: "43.1",
      taughtDomains: ["Fouille de données", "Développement web"],
      continent: "EUROPE",
      photos: { create: [{ licenseUrl: null, position: 0 }] },
    });
    expect(data).not.toHaveProperty("_id");
  });

  it("rejects values the schema does not allow", () => {
    const { data, errors } = parseDestination({
      ...raw,
      continent: "ANTARCTICA",
      seats: "0",
      monthlyFood: "abc",
    });
    expect(data).toBeNull();
    expect(errors).toHaveLength(3);
  });
});
