import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { describe, expect, it, vi } from "vitest";
import { parseFields, type Field } from "@/lib/admin/fields";
import { bentoSpans, shownStage, shownStatus, toPublic, videoEmbed } from "@/lib/project";
import { suggestions } from "../prisma/tools";
import { skills } from "../prisma/content";

vi.mock("server-only", () => ({}));
const { checkLink, isPublicAddress } = await import("@/lib/link-check");

describe("what visitors see", () => {
  it("never sends the address of a private repository", () =>
    expect(JSON.stringify(toPublic({ repoUrl: "https://github.com/a/secret", repoPrivate: true }))).not.toContain("secret"));
  it("keeps a public repository", () => expect(toPublic({ repoUrl: "https://github.com/a/b", repoPrivate: false }).repoUrl).toBeTruthy());
  it.each([
    [true, "https://a.com", "LIVE"],
    [false, "https://a.com", null],
    [true, null, null],
  ] as const)("live needs a confirmation (%s) and a link (%s)", (liveConfirmed, demoUrl, shown) =>
    expect(shownStatus({ status: "LIVE", liveConfirmed, demoUrl })).toBe(shown));
  it("shows other statuses as they are", () => expect(shownStatus({ status: "PROTOTYPE", liveConfirmed: false, demoUrl: null })).toBe("PROTOTYPE"));
  it("does not let an old note argue with the status", () =>
    expect([shownStage("In development", "ARCHIVED"), shownStage("In development", null), shownStage("Group work", "LIVE")]).toEqual([null, "In development", "Group work"]));
});

describe("videoEmbed", () => {
  it.each(["https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=5", "https://youtu.be/dQw4w9WgXcQ", "https://m.youtube.com/shorts/dQw4w9WgXcQ"])("plays %s", (url) =>
    expect(videoEmbed(url)).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/dQw4w9WgXcQ\?/));
  it("plays Vimeo", () => expect(videoEmbed("https://vimeo.com/76979871")).toContain("player.vimeo.com/video/76979871"));
  it("keeps the key of an unlisted Vimeo video", () => expect(videoEmbed("https://vimeo.com/123456789/abcdef1234")).toMatch(/video\/123456789\?.*&h=abcdef1234$/));
  it.each([null, "nonsense", "https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ", "https://youtu.be/../../x", "https://example.com/a.mp4"])("only links %s", (url) =>
    expect(videoEmbed(url)).toBeNull());
});

describe("bentoSpans", () => {
  it.each([1, 2, 3, 4, 5, 6, 7, 8])("fills every row with %i tiles", (count) => {
    let row = 0;
    for (const span of bentoSpans(count)) {
      row += span;
      expect(row).toBeLessThanOrEqual(6);
      if (row === 6) row = 0;
    }
    expect(row).toBe(0);
  });
});

describe("links field", () => {
  const field: Field = { name: "links", label: "Links", type: "links", options: [{ value: "OTHER", label: "Other" }] };
  const parse = (...rows: [string, string, string][]) => {
    const form = new FormData();
    for (const [kind, label, url] of rows) for (const [part, value] of [["kind", kind], ["label", label], ["url", url]]) form.append(`links.${part}`, value);
    return parseFields([field], form);
  };
  it("keeps full rows and drops empty ones", () =>
    expect(parse(["OTHER", "Manual", "https://a.com/x"], ["OTHER", "", ""]).data.links).toEqual([{ kind: "OTHER", label: "Manual", url: "https://a.com/x" }]));
  it.each([["OTHER", "Manual", "javascript:alert(1)"], ["OTHER", "", "https://a.com"], ["HACK", "Manual", "https://a.com"]] as [string, string, string][])("refuses %s %s %s", (...row) =>
    expect(parse(row).ok).toBe(false));
  it("limits how many", () => expect(parse(...Array.from({ length: 11 }, () => ["OTHER", "A", "https://a.com"] as [string, string, string])).ok).toBe(false));
});

describe("link check", () => {
  it.each(["127.0.0.1", "10.1.2.3", "169.254.169.254", "172.20.0.1", "192.168.1.1", "0.0.0.0", "::1", "fd00::1", "fe80::1", "::ffff:127.0.0.1", "64:ff9b::7f00:1", "2002:7f00:1::"])("treats %s as private", (ip) =>
    expect(isPublicAddress(ip)).toBe(false));
  it.each(["8.8.8.8", "2606:4700::1111"])("treats %s as public", (ip) => expect(isPublicAddress(ip)).toBe(true));
  it("never reaches a server on the private network", async () => {
    let visits = 0;
    const server = createServer((_, response) => { visits++; response.end("ok"); });
    await new Promise<void>((done) => server.listen(0, done));
    const { port } = server.address() as AddressInfo;
    // Proves the server really answers, so a count of zero below means something.
    expect((await fetch(`http://127.0.0.1:${port}`)).ok).toBe(true);
    const results = await Promise.all([`http://127.0.0.1:${port}`, `http://localhost:${port}`, `http://2130706433:${port}`, "file:///etc/passwd"].map(checkLink));
    server.close();
    expect([results, visits]).toEqual([[false, false, false, false], 1]);
  });
});

describe("tool suggestions", () => {
  it("does not repeat what is already in the list", () => {
    const names = [...skills.map(([name]) => name), ...suggestions.map(([name]) => name)];
    expect(new Set(names).size).toBe(names.length);
  });
});
