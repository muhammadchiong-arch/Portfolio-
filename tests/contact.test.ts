import { describe, expect, it } from "vitest";
import { contactSchema } from "@/lib/contact";

const good = { name: "Ana Cruz", email: "ana@example.com", message: "I need a booking page for my shop." };

describe("contact form", () => {
  it("accepts a normal message", () => expect(contactSchema.safeParse(good).success).toBe(true));
  it.each([{ name: "A" }, { email: "ana@" }, { email: "a@b.co\nBcc: x@y.zz" }, { message: "hi" }, { message: "x".repeat(4001) }])("refuses %o", (change) =>
    expect(contactSchema.safeParse({ ...good, ...change }).success).toBe(false));
  it("treats no service as nothing", () => expect(contactSchema.parse({ ...good, serviceId: "" }).serviceId).toBeNull());
});
