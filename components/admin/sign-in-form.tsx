"use client";

import { useState, type FormEvent } from "react";
import { Button, FieldRow, Notice } from "@/components/form";
import { authClient } from "@/lib/auth-client";

export function SignInForm() {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setProblem("");
    try {
      const { error } = await authClient.signIn.email({ email: String(form.get("email")).trim(), password: String(form.get("password")) });
      // A full load, so the dashboard starts fresh with the new session.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      if (!error) return window.location.assign("/admin");
      setProblem(
        error.status === 429 ? "Too many tries. Wait 5 minutes, then try again."
          : error.status === 403 ? "The address you opened does not match SITE_URL in the site's settings."
          : error.status && error.status < 500 ? "The email or password is not right."
          : "Sign in is not working right now. Try again in a moment.",
      );
    } catch {
      setProblem("Could not reach the site. Check your connection.");
    }
    setBusy(false);
  }

  return (
    <form method="post" onSubmit={onSubmit} className="grid gap-5">
      <FieldRow field={{ name: "email", label: "Email", type: "email", required: true }} inputProps={{ autoComplete: "username" }} />
      <FieldRow field={{ name: "password", label: "Password", type: "text", required: true }} inputProps={{ type: "password", autoComplete: "current-password" }} />
      {problem ? <Notice tone="danger" title={problem} /> : null}
      <Button type="submit" busy={busy}>{busy ? "Signing in" : "Sign in"}</Button>
    </form>
  );
}
