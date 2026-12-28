export type Inquiry = { id: string; name: string; email: string; message: string; service?: string | null };

/** One line without line breaks or hidden characters. */
const line = (text: string) => text.replace(/[\p{Cc}\p{Cf}\u2028\u2029]+/gu, " ").replace(/\s+/g, " ").trim();

/**
 * The email that tells me about a new inquiry. It is plain text on purpose: whatever a visitor types stays text,
 * and can never become a link or a picture that looks like part of the email. Pressing Reply answers the visitor.
 */
export function inquiryEmail({ id, name, email, message, service }: Inquiry, siteUrl: string, to: string) {
  return {
    from: "Portfolio <onboarding@resend.dev>",
    to: [to],
    reply_to: email,
    subject: `New inquiry from ${line(name).slice(0, 80)}`,
    text: [
      "Someone wrote to you from your portfolio.",
      "",
      `Name: ${line(name)}`,
      `Email: ${line(email)}`,
      ...(service ? [`About: ${line(service)}`] : []),
      "",
      "Message:",
      message,
      "",
      "----",
      "Reply to this email to answer them. Check the address first, because the form cannot prove who wrote.",
      `See it in your dashboard: ${siteUrl}/admin/inquiries/${id}`,
    ].join("\n"),
  };
}
