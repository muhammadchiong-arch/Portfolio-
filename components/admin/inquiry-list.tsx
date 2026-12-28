import Link from "next/link";
import { StatusBadge } from "@/components/status";
import { formatDay } from "@/lib/format";
import type { InquiryStatus } from "@/lib/generated/prisma/enums";

type Inquiry = { id: string; name: string; message: string; status: InquiryStatus; createdAt: Date };

export function InquiryList({ inquiries, empty = "Messages from the contact form will show up here." }: { inquiries: Inquiry[]; empty?: string }) {
  if (!inquiries.length)
    return <div className="dp-empty"><p className="title-3">No inquiries here</p><p className="small dp-secondary">{empty}</p></div>;
  return (
    <div className="dp-card dp-table-wrap" tabIndex={0} role="region" aria-label="Inquiries">
      <table className="dp-table small">
        <thead><tr><th scope="col">From</th><th scope="col">Message</th><th scope="col">Status</th><th scope="col">Received</th></tr></thead>
        <tbody>
          {inquiries.map((inquiry) => (
            <tr key={inquiry.id} className={inquiry.status === "NEW" ? "is-new" : undefined}>
              <td><Link className="dp-link control" href={`/admin/inquiries/${inquiry.id}`}>{inquiry.name}</Link></td>
              <td className="dp-clip">{inquiry.message}</td>
              <td><StatusBadge status={inquiry.status} /></td>
              <td className="label dp-secondary">{formatDay(inquiry.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
