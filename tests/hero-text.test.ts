import { describe, expect, it } from "vitest";
import { splitKeyWords } from "@/components/hero-text";

describe("key words", () => {
  it("finds the last three things in a sentence", () =>
    expect(splitKeyWords("I build systems that handle orders, records and payments.")).toEqual({ before: "I build systems that handle ", words: ["orders", "records", "payments"], after: "." }));
  it("leaves other sentences alone", () => {
    expect(splitKeyWords("I build web systems.")).toBeNull();
    expect(splitKeyWords("")).toBeNull();
  });
});
