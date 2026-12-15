import { hashPassword, verifyPassword } from "../../src/utils/password.js";

describe("password hashing", () => {
  it("never stores the password in clear and salts every hash", async () => {
    const first = await hashPassword("s3cret-Pass");
    const second = await hashPassword("s3cret-Pass");
    expect(first).not.toContain("s3cret-Pass");
    expect(first).toMatch(/^scrypt:[0-9a-f]{32}:[0-9a-f]{128}$/);
    expect(first).not.toBe(second);
  });

  it("verifies only the right password", async () => {
    const stored = await hashPassword("s3cret-Pass");
    expect(await verifyPassword("s3cret-Pass", stored)).toBe(true);
    expect(await verifyPassword("wrong-pass", stored)).toBe(false);
  });

  it("rejects malformed hashes", async () => {
    expect(await verifyPassword("anything", "!")).toBe(false);
    expect(await verifyPassword("anything", "scrypt:abcd:")).toBe(false);
  });
});
