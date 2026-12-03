import { describe, expect, it } from "vitest";
import {
  addDays,
  addMonths,
  excerpt,
  isDateKey,
  monthGrid,
  parseEntryForm,
  parseMonthKey,
} from "./journal-rules";

const form = (values: Record<string, string>) => ({
  get: (name: string) => values[name] ?? null,
});

describe("isDateKey", () => {
  it("accepts real days only", () => {
    expect(isDateKey("2026-12-03")).toBe(true);
    expect(isDateKey("2028-02-29")).toBe(true);
    expect(isDateKey("2026-02-29")).toBe(false);
    expect(isDateKey("2026-13-01")).toBe(false);
    expect(isDateKey("3 Dec")).toBe(false);
    expect(isDateKey(undefined)).toBe(false);
  });
});

describe("addDays / addMonths", () => {
  it("crosses month and year boundaries", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2026-01", -1)).toBe("2025-12");
  });
});

describe("parseMonthKey", () => {
  it("rejects bad months", () => {
    expect(parseMonthKey("2026-12")).toEqual({ year: 2026, month: 12 });
    expect(parseMonthKey("2026-00")).toBeNull();
    expect(parseMonthKey("2026-1")).toBeNull();
  });
});

describe("monthGrid", () => {
  it("lays out December 2026 in Monday-first weeks", () => {
    const weeks = monthGrid("2026-12");
    // 1 Dec 2026 is a Tuesday.
    expect(weeks[0]).toEqual([null, "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]);
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks.flat().filter(Boolean)).toHaveLength(31);
    expect(weeks.at(-1)).toEqual(["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", null, null, null]);
  });
});

describe("excerpt", () => {
  it("keeps short text and cuts long text at a word", () => {
    expect(excerpt("  hello\n\nworld ")).toBe("hello world");
    expect(excerpt("alpha beta gamma delta", 14)).toBe("alpha beta…");
  });
});

describe("parseEntryForm", () => {
  it("accepts a normal entry", () => {
    const r = parseEntryForm(form({ entryDate: "2026-12-03", title: " Hi ", body: "Text\r\nmore", mood: "good" }));
    expect(r).toEqual({ ok: true, value: { entryDate: "2026-12-03", title: "Hi", body: "Text\nmore", mood: "good" } });
  });

  it("treats an empty title and mood as none", () => {
    const r = parseEntryForm(form({ entryDate: "2026-12-03", title: "", body: "x", mood: "" }));
    expect(r).toEqual({ ok: true, value: { entryDate: "2026-12-03", title: null, body: "x", mood: null } });
  });

  it("rejects bad input", () => {
    expect(parseEntryForm(form({ entryDate: "nope", body: "x" })).ok).toBe(false);
    expect(parseEntryForm(form({ entryDate: "2026-12-03", body: "   " })).ok).toBe(false);
    expect(parseEntryForm(form({ entryDate: "2026-12-03", body: "x", mood: "ecstatic" })).ok).toBe(false);
    expect(parseEntryForm(form({ entryDate: "2026-12-03", body: "x", title: "t".repeat(201) })).ok).toBe(false);
  });
});
