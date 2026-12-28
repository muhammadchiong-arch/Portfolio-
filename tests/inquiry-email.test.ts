import { describe, expect, it } from "vitest";
import { inquiryEmail } from "@/lib/inquiry-email";
import { personData } from "@/lib/person";

const base = { id: "abc", name: "Ana Cruz", email: "ana@example.com", message: "Hello.\nI need a system." };

describe("inquiry email", () => {
  it("goes to me, and Reply goes to the visitor", () => {
    const mail = inquiryEmail(base, "https://site.test", "me@example.com");
    expect(mail).toMatchObject({ to: ["me@example.com"], reply_to: "ana@example.com", subject: "New inquiry from Ana Cruz" });
    expect(mail.text).toContain("Hello.\nI need a system.");
    expect(mail.text).toContain("https://site.test/admin/inquiries/abc");
    expect(mail.text).not.toContain("About:");
    expect(mail).not.toHaveProperty("html");
  });
  it("keeps the subject on one line and short", () => {
    const { subject } = inquiryEmail({ ...base, name: `A\r\nBcc: someone@example.com\u202e${"x".repeat(200)}` }, "https://site.test", "me@example.com");
    expect(subject).not.toMatch(/[\r\n\u202e]/);
    expect(subject.length).toBeLessThan(110);
  });
  it("says what it is about when a service was picked", () => expect(inquiryEmail({ ...base, service: "Websites" }, "https://site.test", "me@example.com").text).toContain("About: Websites"));
});

describe("person data", () => {
  it("cannot close its own script", () => expect(personData({ name: "</script>", title: "Dev", location: null, githubUrl: null, linkedinUrl: null, languages: [] }, "https://site.test")).not.toContain("</"));
});
