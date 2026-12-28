import type { Metadata } from "next";
import Link from "next/link";
import { SignInForm } from "@/components/admin/sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center px-4 py-12">
      <div className="dp-tile w-full max-w-[24rem] !gap-6">
        <h1 className="title-2">Sign in</h1>
        <SignInForm />
        <Link href="/" className="dp-link small">Back to the site</Link>
      </div>
    </main>
  );
}
