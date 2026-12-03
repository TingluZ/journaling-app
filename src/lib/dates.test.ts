import { describe, expect, it } from "vitest";
import {
  formatLongDate,
  greetingFor,
  isValidTimeZone,
  toDateKey,
} from "./dates";

describe("toDateKey", () => {
  it("uses the user's time zone, not UTC", () => {
    // 23:30 UTC on 3 Dec is already 4 Dec in Tokyo and still 3 Dec in New York.
    const date = new Date("2026-12-03T23:30:00Z");
    expect(toDateKey(date, "UTC")).toBe("2026-12-03");
    expect(toDateKey(date, "Asia/Tokyo")).toBe("2026-12-04");
    expect(toDateKey(date, "America/New_York")).toBe("2026-12-03");
  });
});

describe("greetingFor", () => {
  it("follows the local hour", () => {
    expect(greetingFor(new Date("2026-12-03T08:00:00Z"), "UTC")).toBe(
      "Good morning",
    );
    expect(greetingFor(new Date("2026-12-03T08:00:00Z"), "America/Los_Angeles")).toBe(
      "Good night",
    );
    expect(greetingFor(new Date("2026-12-03T19:00:00Z"), "UTC")).toBe(
      "Good evening",
    );
  });
});

describe("formatLongDate", () => {
  it("formats a readable day", () => {
    expect(formatLongDate(new Date("2026-12-03T12:00:00Z"), "UTC")).toBe(
      "Thursday 3 December",
    );
  });
});

describe("isValidTimeZone", () => {
  it("accepts IANA names and rejects junk", () => {
    expect(isValidTimeZone("Europe/London")).toBe(true);
    expect(isValidTimeZone("Not/AZone")).toBe(false);
  });
});
