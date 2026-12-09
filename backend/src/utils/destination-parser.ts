import type { Prisma } from "../generated/prisma/client.js";
import { CefrLevel, Continent, StayPeriod } from "../generated/prisma/enums.js";

export type RawRecord = Record<string, unknown>;

export interface ParseResult<T> {
  data: T | null;
  errors: string[];
}

type PhotoInput = Prisma.DestinationPhotoCreateWithoutDestinationInput;
type DestinationInput = Prisma.DestinationCreateInput;

const REQUIRED_PHOTO_FIELDS = ["url", "author", "license", "sourceUrl"];

const toNumber = (value: string): number =>
  value === "" ? NaN : Number(value);

class FieldReader {
  readonly errors: string[] = [];

  constructor(
    private readonly raw: RawRecord,
    private readonly label = "",
  ) {}

  text(field: string): string {
    const value = this.raw[field];
    if (typeof value === "string") return value.trim();
    return typeof value === "number" ? String(value) : "";
  }

  optionalText(field: string): string | null {
    return this.text(field) || null;
  }

  flag(field: string): boolean {
    return this.raw[field] === true;
  }

  required(field: string): string {
    const value = this.text(field);
    if (!value) this.fail(field, "empty");
    return value;
  }

  number(field: string, min = 0, max = Infinity): number {
    const value = toNumber(this.text(field));
    if (!(value >= min && value <= max))
      this.fail(field, `invalid (${this.text(field)})`);
    return value;
  }

  optionalNumber(field: string): number | null {
    return this.text(field) ? this.number(field) : null;
  }

  positiveInteger(field: string): number {
    const value = toNumber(this.text(field));
    if (!Number.isInteger(value) || value < 1)
      this.fail(field, `must be a number ≥ 1 (${this.text(field)})`);
    return value;
  }

  amount(field: string): string {
    const value = this.text(field);
    if (!(toNumber(value) >= 0)) this.fail(field, `invalid (${value})`);
    return value;
  }

  list(field: string): string[] {
    const value = this.text(field)
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    if (value.length === 0) this.fail(field, "empty");
    return value;
  }

  enumValue<T extends string>(
    field: string,
    values: Record<string, T>,
  ): T | null {
    const value = this.text(field);
    const match = Object.values(values).find((allowed) => allowed === value);
    if (!match) this.fail(field, `invalid (${value})`);
    return match ?? null;
  }

  private fail(field: string, reason: string): void {
    this.errors.push(`${this.label}${field} ${reason}`);
  }
}

function parsePhoto(
  raw: RawRecord,
  position: number,
): { data: PhotoInput; errors: string[] } {
  const reader = new FieldReader(raw, `photo ${position + 1} : `);
  REQUIRED_PHOTO_FIELDS.forEach((field) => reader.required(field));

  const isDecorative = reader.flag("isDecorative");
  const data: PhotoInput = {
    url: reader.text("url"),
    altText: isDecorative ? null : reader.required("altText"),
    isDecorative,
    author: reader.text("author"),
    license: reader.text("license"),
    licenseUrl: reader.optionalText("licenseUrl"),
    sourceUrl: reader.text("sourceUrl"),
    position,
  };
  return { data, errors: reader.errors };
}

export function parseDestination(
  raw: RawRecord,
): ParseResult<DestinationInput> {
  const reader = new FieldReader(raw);
  const rawPhotos = Array.isArray(raw.photos)
    ? (raw.photos as RawRecord[])
    : [];
  const photos = rawPhotos.map(parsePhoto);

  const fields = {
    name: reader.required("name"),
    city: reader.required("city"),
    country: reader.required("country"),
    latitude: reader.number("latitude", -90, 90),
    longitude: reader.number("longitude", -180, 180),
    description: reader.required("description"),
    taughtDomains: reader.list("taughtDomains"),
    teachingLanguages: reader.list("teachingLanguages"),
    localLife: reader.text("localLife"),
    monthlyHousing: reader.amount("monthlyHousing"),
    monthlyFood: reader.amount("monthlyFood"),
    monthlyTransport: reader.amount("monthlyTransport"),
    monthlyTotal: reader.amount("monthlyTotal"),
    currency: reader.required("currency"),
    seats: reader.positiveInteger("seats"),
    minGpa: reader.number("minGpa"),
    stayDurationMonths: reader.positiveInteger("stayDurationMonths"),
    fees: reader.optionalNumber("fees"),
  };
  const continent = reader.enumValue("continent", Continent);
  const minEnglishLevel = reader.enumValue("minEnglishLevel", CefrLevel);
  const period = reader.enumValue("period", StayPeriod);

  const errors = [...reader.errors, ...photos.flatMap((photo) => photo.errors)];
  if (errors.length > 0 || !continent || !minEnglishLevel || !period)
    return { data: null, errors };

  return {
    data: {
      ...fields,
      continent,
      minEnglishLevel,
      period,
      photos: { create: photos.map((photo) => photo.data) },
    },
    errors,
  };
}
