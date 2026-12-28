"use client";

import { useState, type FormEvent } from "react";
import { Button, FieldRow, Notice } from "@/components/form";
import { authClient } from "@/lib/auth-client";

export function PasswordForm() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string }>();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const newPassword = String(form.get("next"));
    if (newPassword.length < 12) return setResult({ ok: false, text: "The new password needs at least 12 characters." });
    setBusy(true);
    const { error } = await authClient.changePassword({ currentPassword: String(form.get("current")), newPassword, revokeOtherSessions: true });
    setBusy(false);
    if (!error) element.reset();
    setResult(
      error ? { ok: false, text: error.status === 429 ? "Too many tries. Wait 5 minutes, then try again." : "The current password is not right." }
        : { ok: true, text: "Password changed. Other devices are signed out." },
    );
  }

  return (
    <form method="post" onSubmit={onSubmit} className="grid max-w-[26rem] gap-5">
      <FieldRow field={{ name: "current", label: "Current password", type: "text", required: true }} inputProps={{ type: "password", autoComplete: "current-password" }} />
      <FieldRow field={{ name: "next", label: "New password", type: "text", required: true, help: "At least 12 characters." }} inputProps={{ type: "password", autoComplete: "new-password" }} />
      {result ? <Notice tone={result.ok ? "success" : "danger"} title={result.text} /> : null}
      <Button type="submit" variant="secondary" busy={busy} className="justify-self-start">Change password</Button>
    </form>
  );
}
