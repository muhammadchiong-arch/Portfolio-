import { describe, expect, it } from "vitest";
import { education, experience, profile, projects, services, skills } from "../prisma/content";

const publicText = JSON.stringify({ profile, projects: projects.filter((p) => p.published), experience, education });

describe("first content", () => {
  it("has no placeholders left in what visitors see", () => expect(publicText).not.toMatch(/\[[A-Z][a-z]+[^"\]]*\]|lorem|TODO/));
  it("keeps the phone number private", () => expect(publicText).not.toMatch(/\+?63\d{9,}|09\d{9}/));
  it("has a valid email", () => expect(profile.email).toMatch(/^[^@\s;]+@[^@\s;]+\.[a-z]+$/));
  it("uses each project address once", () => expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length));
  it("only uses skills that exist", () => {
    const names = new Set(skills.map(([name]) => name));
    expect(projects.flatMap((p) => p.stack).filter((name) => !names.has(name))).toEqual([]);
  });
  it("keeps PrintServeX hidden until the classmate agrees", () =>
    expect(projects.find((p) => p.slug === "printservex")?.published).toBe(false));
  it("keeps services hidden at launch", () => expect(services.some((s) => s.published)).toBe(false));
});
