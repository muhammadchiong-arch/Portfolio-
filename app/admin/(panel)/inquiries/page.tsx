import type { Metadata } from "next";
import Link from "next/link";
import { InquiryList } from "@/components/admin/inquiry-list";
import { DoneNotice, PageHead } from "@/components/admin/page-head";
import { db } from "@/lib/db";
import { InquiryStatus } from "@/lib/generated/prisma/enums";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Inquiries" };

const tabs = [["Inbox", ""], ["New", "NEW"], ["Replied", "REPLIED"], ["Archived", "ARCHIVED"]];
const PAGE = 25;

// Dashboard pages wait for the session check and fresh data.
export const instant = false;

export default async function InquiriesPage({ searchParams }: PageProps<"/admin/inquiries">) {
  await requireAdmin();
  const query = await searchParams;
  const status = typeof query.status === "string" && Object.hasOwn(InquiryStatus, query.status) ? (query.status as InquiryStatus) : null;
  const page = Math.max(1, Math.min(10_000, Number.parseInt(String(query.page), 10) || 1));
  const where = status ? { status } : { status: { not: InquiryStatus.ARCHIVED } };
  const [total, inquiries] = await Promise.all([
    db.inquiry.count({ where }),
    db.inquiry.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE, take: PAGE }),
  ]);
  const link = (to: number) => `/admin/inquiries?${new URLSearchParams({ ...(status && { status }), page: String(to) })}`;

  return (
    <>
      <PageHead title="Inquiries">Only you can see these messages.</PageHead>
      <DoneNotice query={query} />
      <nav aria-label="Filter" className="mb-4 flex flex-wrap">
        {tabs.map(([label, value]) => (
          <Link key={label} href={value ? `/admin/inquiries?status=${value}` : "/admin/inquiries"} className="dp-navlink control" aria-current={(status ?? "") === value ? "page" : undefined}>{label}</Link>
        ))}
      </nav>
      <InquiryList inquiries={inquiries} empty={status ? "Nothing has this status right now." : undefined} />
      {total > PAGE ? (
        <div className="mt-4 flex items-center gap-4">
          {page > 1 ? <Link className="dp-link control" href={link(page - 1)}>Newer</Link> : null}
          {page * PAGE < total ? <Link className="dp-link control" href={link(page + 1)}>Older</Link> : null}
          <span className="small dp-secondary">Page {page} of {Math.ceil(total / PAGE)}</span>
        </div>
      ) : null}
    </>
  );
}
