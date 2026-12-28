"use client";

import { startTransition, useActionState, useId, useState, type FormEvent } from "react";
import { Button, FieldRow, Notice } from "@/components/form";
import type { ActionState } from "@/lib/admin/actions";

const LIMIT = 4 * 1024 * 1024;

type Props = {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  accept: string;
  label: string;
  button: string;
  /** Also asks for a description and a caption, filled in with what is there now. */
  describe?: { alt: string; caption: string | null };
  /** The file may be left out, to change only the words. */
  fileOptional?: boolean;
};

export function UploadForm({ action, accept, label, button, describe, fileOptional }: Props) {
  const id = useId();
  const [state, submit, busy] = useActionState(action, {});
  const [problem, setProblem] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const file = form.get("file");
    // Checked here too, because a file that is too large never reaches the server.
    const issue = !(file instanceof File) || !file.size ? (fileOptional ? "" : "Choose a file first.") : file.size > LIMIT ? "The file is larger than 4 MB. Choose a smaller one." : "";
    setProblem(issue);
    if (!issue) startTransition(() => submit(form));
  }

  const message = problem || state.message;
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <div className="dp-field">
        <label className="control" htmlFor={id}>{label}</label>
        <input id={id} name="file" type="file" accept={accept} className="dp-input small file:mr-3 file:cursor-pointer file:font-medium" />
        <p className="dp-note small">Up to 4 MB.</p>
      </div>
      {describe ? (
        <>
          <FieldRow field={{ name: "alt", label: "What the picture shows", type: "text", required: true, max: 160, help: "Read aloud to visitors who cannot see it." }} value={describe.alt} />
          <FieldRow field={{ name: "caption", label: "Caption", type: "text", max: 160, help: "Shown under the picture." }} value={describe.caption ?? ""} />
        </>
      ) : null}
      {message && !busy ? <Notice tone={state.ok && !problem ? "success" : "danger"} title={message} /> : null}
      <Button type="submit" variant="secondary" busy={busy} className="justify-self-start">{busy ? "Saving" : button}</Button>
    </form>
  );
}
