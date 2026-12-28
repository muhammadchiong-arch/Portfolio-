import { ArrowLeft, Mail } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { MarkRead } from "@/components/admin/mark-read";
import { StatusBadge } from "@/components/status";
import { deleteInquiry, setInquiryStatus } from "@/lib/admin/actions";
import { db } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Inquiry" };

const actions = [["Mark as replied", "REPLIED"], ["Mark as read", "READ"], ["Mark as new", "NEW"], ["Archive", "ARCHIVED"]];

// Dashboard pages wait for the session check and fresh data.
export const instant = false;

export default async function InquiryPage({ params }: PageProps<"/admin/inquiries/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const inquiry = await db.inquiry.findUnique({ where: { id }, include: { service: true } });
  if (!inquiry) notFound();
  const reply = `mailto:${encodeURIComponent(inquiry.email)}?subject=${encodeURIComponent("Your message on my portfolio")}`;

  return (
    <article className="max-w-[44rem]">
      {inquiry.status === "NEW" ? <MarkRead key={inquiry.id} id={inquiry.id} /> : null}
      <Link href="/admin/inquiries" className="dp-link control"><ArrowLeft size={18} strokeWidth={1.75} aria-hidden className="dp-icon" />All inquiries</Link>
      <div className="dp-tile mt-4">
        <div className="dp-row"><h1 className="title-2">{inquiry.name}</h1><StatusBadge status={inquiry.status} /></div>
        <p className="small dp-secondary">{inquiry.email}, {formatDay(inquiry.createdAt)}{inquiry.service ? `, about ${inquiry.service.title}` : ""}</p>
        <p className="body mt-3 wrap-anywhere whitespace-pre-wrap">{inquiry.message}</p>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <a href={reply} className="dp-button dp-button--primary control"><Mail size={18} strokeWidth={1.75} aria-hidden className="dp-icon" />Reply by email</a>
        {actions.filter(([, status]) => status !== inquiry.status).map(([label, status]) => (
          <form key={status} action={setInquiryStatus.bind(null, id, status)}><button className="dp-button dp-button--secondary control">{label}</button></form>
        ))}
        <ConfirmButton action={deleteInquiry.bind(null, id)} label="Delete" title="Delete this inquiry?" text="The message is removed for good. Archive it instead if you may need it later." />
      </div>
    </article>
  );
}
