import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className="container-page grid justify-items-start gap-4 py-24">
      <h1 className="title-1">This page is not here</h1>
      <p className="body dp-secondary">The link may be old, or the project may be hidden for now.</p>
      <ButtonLink href="/">Go to the home page</ButtonLink>
    </main>
  );
}
