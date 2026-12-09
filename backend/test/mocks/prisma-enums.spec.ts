import { readFileSync } from "node:fs";
import * as mockedEnums from "./prisma-enums.js";

const SCHEMA_FILE = new URL("../../prisma/schema.prisma", import.meta.url);

function readSchemaEnums(): Map<string, string[]> {
  const schema = readFileSync(SCHEMA_FILE, "utf-8");
  const enums = new Map<string, string[]>();
  for (const [, name, body] of schema.matchAll(/^enum (\w+) \{([^}]*)\}/gm))
    enums.set(name, body.split(/\s+/).filter(Boolean));
  return enums;
}

describe("prisma enums mock", () => {
  it("matches the enums of schema.prisma", () => {
    const schemaEnums = readSchemaEnums();
    for (const [name, values] of Object.entries(mockedEnums))
      expect(Object.values(values), name).toEqual(schemaEnums.get(name));
  });
});
