import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/lib/auth";

const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

/** Call this first in every admin page and every admin action. */
export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/admin/sign-in");
  return session.user;
}
