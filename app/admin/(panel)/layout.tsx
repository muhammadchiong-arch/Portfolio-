import { Suspense, type ReactNode } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export default function PanelLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<p className="small dp-secondary p-6" role="status">Loading the dashboard</p>}><Panel>{children}</Panel></Suspense>;
}

async function Panel({ children }: { children: ReactNode }) {
  await requireAdmin();
  const unread = await db.inquiry.count({ where: { status: "NEW" } });
  return (
    <div className="lg:flex">
      <AdminNav unread={unread} />
      <main id="main" className="min-w-0 flex-1 px-4 py-8 md:px-8">
        <Suspense fallback={<p className="small dp-secondary" role="status">Loading</p>}>{children}</Suspense>
      </main>
    </div>
  );
}
