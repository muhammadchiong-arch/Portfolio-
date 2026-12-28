import Link from "next/link";
import { PageHead } from "@/components/admin/page-head";
import { InquiryList } from "@/components/admin/inquiry-list";
import { resources, type ResourceKey } from "@/lib/admin/resources";
import { table } from "@/lib/admin/table";
import { db } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { requireAdmin } from "@/lib/session";

// Dashboard pages wait for the session check and fresh data.
export const instant = false;

export default async function OverviewPage() {
  await requireAdmin();
  const keys = Object.keys(resources) as ResourceKey[];
  const [projects, published, inquiries, unread, recent, changed] = await Promise.all([
    db.project.count(), db.project.count({ where: { published: true } }), db.inquiry.count(), db.inquiry.count({ where: { status: "NEW" } }),
    db.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 5, include: { service: true } }),
    Promise.all(keys.map(async (key) => (await table(key).findMany({ orderBy: { updatedAt: "desc" }, take: 5 })).map((row) => ({
      id: row.id, key, name: String(row[resources[key].nameField]), updatedAt: row.updatedAt,
    })))),
  ]);
  const stats = [["Projects", projects], ["Published", published], ["Hidden", projects - published], ["Inquiries", inquiries], ["New inquiries", unread]] as const;
  const changes = changed.flat().sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()).slice(0, 5);

  return (
    <>
      <PageHead title="Overview" />
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
        {stats.map(([label, value]) => (
          <div key={label} className="dp-card dp-stat"><dt className="small dp-secondary">{label}</dt><dd className="title-2">{value}</dd></div>
        ))}
      </dl>
      <h2 className="title-3 mt-12 mb-4">Latest inquiries</h2>
      <InquiryList inquiries={recent} />
      <h2 className="title-3 mt-12 mb-4">Latest changes</h2>
      <ul className="dp-card px-6">
        {changes.map((change) => (
          <li key={change.id} className="flex flex-wrap items-center justify-between gap-x-4 border-line py-1 not-first:border-t">
            <Link href={`/admin/${change.key}/${change.id}`} className="dp-link control">{change.name}</Link>
            <span className="label dp-secondary">{resources[change.key].title}, {formatDay(change.updatedAt)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
