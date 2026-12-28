import { describe, expect, it } from "vitest";
import { parseFields, slugify, toFormValues, type Field } from "@/lib/admin/fields";
import { resources } from "@/lib/admin/resources";

const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
};
const one = (field: Partial<Field>, value: string) => parseFields([{ name: "x", label: "X", type: "text", ...field }], form({ x: value }));

const flow = resources.projects.fields.find((field) => field.name === "flow")!;

describe("parseFields", () => {
  it("asks for needed fields", () => expect(one({ required: true }, "  ").errors.x).toBe("X is needed."));
  it("stores an empty optional field as nothing", () => expect(one({}, "").data.x).toBeNull());
  it("limits the length", () => expect(one({ max: 3 }, "abcd").ok).toBe(false));
  it("splits lines and drops empty ones", () => expect(one({ type: "lines" }, "a\r\n\n b ").data.x).toEqual(["a", "b"]));
  it.each([[""], ["Raw material\nProduction\nSale"], ["1\n2\n3\n4\n5\n6"], ["a\nb\n" + "c".repeat(24)]])("accepts the flow %j", (text) => expect(one({ ...flow, name: "x" }, text).ok).toBe(true));
  it.each([["a"], ["a\nb"], ["1\n2\n3\n4\n5\n6\n7"], ["a\nb\n" + "c".repeat(25)]])("refuses the flow %j", (text) => expect(one({ ...flow, name: "x" }, text).ok).toBe(false));
  it("refuses a choice that is not in the list", () => expect(one({ type: "select", options: [{ value: "A", label: "A" }] }, "B").ok).toBe(false));
  it.each(["javascript:alert(1)", "data:text/html,x", "/admin", "example.com", "ftp://example.com"])("refuses the link %s", (link) =>
    expect(one({ type: "url" }, link).ok).toBe(false));
  it("accepts a normal link", () => expect(one({ type: "url" }, "https://github.com/a/b").ok).toBe(true));
  it("refuses a day that does not exist", () => expect(one({ type: "date" }, "2026-02-31").ok).toBe(false));
  it("ignores fields that are not in the form", () => expect(parseFields([], form({ id: "1", position: "5" })).data).toEqual({}));
  it("keeps the three availability states", () =>
    expect(["yes", "no", ""].map((value) => one({ type: "choice" }, value).data.x)).toEqual([true, false, null]));
});

describe("toFormValues", () => {
  it("shows dates and lists the way the inputs need them", () => {
    const values = toFormValues(resources.experience.fields, { startDate: new Date("2024-03-11"), description: ["a", "b"], published: true });
    expect(values).toMatchObject({ startDate: "2024-03-11", endDate: "", description: "a\nb", published: true });
  });
});

describe("slugify", () => {
  it.each([["EcoBag Creations", "ecobag-creations"], ["  Niño's Café! ", "nino-s-cafe"], ["../../admin", "admin"], ["!!!", ""]])("%s", (text, slug) =>
    expect(slugify(text)).toBe(slug));
});
