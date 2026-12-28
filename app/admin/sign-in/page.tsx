import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { SignInForm } from "@/components/admin/sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center px-4 py-12">
      <div className="dp-tile w-full max-w-[24rem] !gap-6">
        <div className="grid gap-5">
          <Logo className="!h-9" />
          <h1 className="title-2">Sign in</h1>
        </div>
        <SignInForm />
        <Link href="/" className="dp-link small">Back to the site</Link>
      </div>
    </main>
  );
}
