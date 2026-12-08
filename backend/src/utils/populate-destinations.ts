import { readFile } from "node:fs/promises";
import { Logger } from "@nestjs/common";
import type { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { parseDestination, type RawRecord } from "./destination-parser.js";

const DATA_FILE = new URL("../../data/destinations.json", import.meta.url);

const logger = new Logger("PopulateDestinations");

export async function populateDestinations(
  prisma: PrismaService,
): Promise<void> {
  const existingCount = await prisma.destination.count();
  if (existingCount > 0) {
    logger.log(`${existingCount} destinations already stored, import ignored.`);
    return;
  }

  const items = await readExport();
  const destinations = selectValidDestinations(items);
  await prisma.$transaction(
    destinations.map((data) => prisma.destination.create({ data })),
  );
  logger.log(`${destinations.length}/${items.length} destinations imported.`);
}

async function readExport(): Promise<RawRecord[]> {
  const content = JSON.parse(await readFile(DATA_FILE, "utf-8")) as {
    items?: unknown;
  };
  if (!Array.isArray(content.items))
    throw new Error(`${DATA_FILE.pathname} : table "items" not found`);
  return content.items as RawRecord[];
}

function selectValidDestinations(
  items: RawRecord[],
): Prisma.DestinationCreateInput[] {
  const seenKeys = new Set<string>();

  return items.flatMap((item) => {
    const { data, errors } = parseDestination(item);
    const key = JSON.stringify([item.name, item.city]);
    if (seenKeys.has(key)) errors.push("duplicate (same name and same city)");
    seenKeys.add(key);

    if (data && errors.length === 0) return [data];
    const name =
      typeof item.name === "string" && item.name ? item.name : "";
    logger.warn(`Destination ignored : ${name} : ${errors.join(" ; ")}`);
    return [];
  });
}
