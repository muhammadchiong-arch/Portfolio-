import { ArrowDown, ArrowUp, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DoneNotice, PageHead } from "@/components/admin/page-head";
import { StatusBadge } from "@/components/status";
import { ButtonLink } from "@/components/ui";
import { moveItem, togglePublished } from "@/lib/admin/actions";
import { isResource, resources } from "@/lib/admin/resources";
import { listOrder, table } from "@/lib/admin/table";
import { skillGroups } from "@/lib/format";
import { requireAdmin } from "@/lib/session";

type Props = PageProps<"/admin/[resource]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { resource } = await params;
  return { title: isResource(resource) ? resources[resource].title : "Not found" };
}

// Dashboard pages wait for the session check and fresh data.
export const instant = false;

export default async function ListPage({ params, searchParams }: Props) {
  await requireAdmin();
  const { resource } = await params;
  if (!isResource(resource)) notFound();
  const { title, one, nameField } = resources[resource];
  const rows = await table(resource).findMany({ orderBy: listOrder(resource) });
  const add = <ButtonLink href={`/admin/${resource}/new`}><Plus size={18} strokeWidth={1.75} aria-hidden className="dp-icon" />Add {one}</ButtonLink>;

  return (
    <>
      <PageHead title={title} action={rows.length ? add : null}>The site shows them in this order.</PageHead>
      <DoneNotice query={await searchParams} />
      {rows.length ? (
        <ul className="dp-card">
          {rows.map((row, i) => {
            const name = String(row[nameField]);
            const same = (other?: (typeof rows)[number]) => Boolean(other) && other?.category === row.category;
            return (
              <li key={row.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-line px-4 py-2 not-first:border-t md:px-6">
                <div className="mr-auto min-w-48">
                  <Link href={`/admin/${resource}/${row.id}`} className="dp-link control">{name}</Link>
                  {row.category ? <p className="small dp-secondary">{skillGroups.find((g) => g.category === row.category)?.title}</p> : null}
                </div>
                <StatusBadge status={row.published ? "published" : "draft"} />
                <form action={togglePublished.bind(null, resource, row.id)}>
                  <button className="dp-button dp-button--quiet dp-button--sm control min-w-20" aria-label={`${row.published ? "Hide" : "Publish"} ${name}`}>{row.published ? "Hide" : "Publish"}</button>
                </form>
                <div className="flex">
                  {([[-1, "up", ArrowUp, rows[i - 1]], [1, "down", ArrowDown, rows[i + 1]]] as const).map(([step, word, Icon, other]) => (
                    <form key={word} action={moveItem.bind(null, resource, row.id, step)}>
                      <button className="dp-button dp-button--quiet dp-button--icon" disabled={!same(other)} aria-label={`Move ${name} ${word}`}><Icon size={18} strokeWidth={1.75} aria-hidden className="dp-icon" /></button>
                    </form>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="dp-empty"><h2 className="title-3">Nothing here yet</h2><p className="small dp-secondary">Add your first {one}. You choose when it shows on the site.</p>{add}</div>
      )}
    </>
  );
}
