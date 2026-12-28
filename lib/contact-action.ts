"use server";

import { after } from "next/server";
import { contactSchema, type ContactState } from "@/lib/contact";
import { db } from "@/lib/db";
import { notifyInquiry } from "@/lib/notify";
import { allowTry } from "@/lib/rate-limit";

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

export async function sendMessage(_: ContactState, form: FormData): Promise<ContactState> {
  // People never see this field. Bots fill it in, and get told everything went fine.
  if (text(form, "website")) return { ok: true };

  const parsed = contactSchema.safeParse({
    name: text(form, "name"), email: text(form, "email"), message: text(form, "message"), serviceId: text(form, "serviceId"),
  });
  if (!parsed.success) {
    const errors: ContactState["errors"] = {};
    for (const issue of parsed.error.issues) errors[issue.path[0] as "name"] ??= issue.message;
    return { errors };
  }

  try {
    if (!(await allowTry("contact", 3, 10 * 60)))
      return { message: "You already sent a few messages. Please wait 10 minutes, or email me directly." };
    const { serviceId, ...inquiry } = parsed.data;
    const service = serviceId ? await db.service.findFirst({ where: { id: serviceId, published: true } }) : null;
    const { id } = await db.inquiry.create({ data: { ...inquiry, serviceId: service?.id }, select: { id: true } });
    // Runs after the visitor has the answer, so they never wait for the email.
    after(() => notifyInquiry({ ...inquiry, id, service: service?.title }));
    return { ok: true };
  } catch (error) {
    console.error("Could not save a contact message", error);
    return { message: "Your message was not sent. Please try again, or email me directly." };
  }
}
