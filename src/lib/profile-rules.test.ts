import { describe, expect, it } from "vitest";
import { nameFor, parseProfileForm } from "./profile-rules";

const form = (values: Record<string, string>) => ({ get: (k: string) => values[k] ?? null });

describe("parseProfileForm", () => {
  it("tidies the nickname", () => {
    expect(parseProfileForm(form({ displayName: "  Tess   M ", timeZone: "Europe/London" }))).toEqual({
      ok: true,
      value: { displayName: "Tess M", timeZone: "Europe/London" },
    });
  });

  it("treats a blank nickname as none", () => {
    const r = parseProfileForm(form({ displayName: "   ", timeZone: "UTC" }));
    expect(r).toEqual({ ok: true, value: { displayName: null, timeZone: "UTC" } });
  });

  it("rejects long nicknames and unknown time zones", () => {
    expect(parseProfileForm(form({ displayName: "x".repeat(41), timeZone: "UTC" })).ok).toBe(false);
    expect(parseProfileForm(form({ displayName: "Tess", timeZone: "Mars/Base" })).ok).toBe(false);
  });
});

describe("nameFor", () => {
  it("prefers the nickname", () => {
    expect(nameFor({ displayName: "Tess", email: "t.m@example.com" })).toBe("Tess");
    expect(nameFor({ displayName: null, email: "t.m@example.com" })).toBe("t.m");
  });
});
