import "server-only";
import { env } from "@/lib/env";
import { inquiryEmail, type Inquiry } from "@/lib/inquiry-email";

/**
 * Emails me about a new inquiry, through Resend. The inquiry is already saved before this runs,
 * so when the email fails nothing is lost: the message is still in the dashboard.
 */
export async function notifyInquiry(inquiry: Inquiry) {
  if (!env.RESEND_API_KEY || !env.INQUIRY_EMAIL) return;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      // The same inquiry can never send two emails.
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": `inquiry-${inquiry.id}` },
      body: JSON.stringify(inquiryEmail(inquiry, env.SITE_URL, env.INQUIRY_EMAIL)),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    // Only the reason is written to the log, never what the visitor wrote.
    if (!response.ok) console.error("The inquiry email was not sent", response.status, (await response.text()).slice(0, 300));
  } catch (error) {
    console.error("The inquiry email was not sent", error instanceof Error ? error.name : "unknown reason");
  }
}
