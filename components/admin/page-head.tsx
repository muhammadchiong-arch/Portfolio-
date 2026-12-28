import type { ReactNode } from "react";
import { Notice } from "@/components/form";

export function PageHead({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="title-2">{title}</h1>{children ? <p className="small dp-secondary mt-2">{children}</p> : null}</div>
      {action}
    </div>
  );
}

export function DoneNotice({ query }: { query: Record<string, string | string[] | undefined> }) {
  const text = query.deleted ? "Deleted." : query.added ? "Added." : null;
  return text ? <div className="mb-6"><Notice tone="success" title={text} /></div> : null;
}
