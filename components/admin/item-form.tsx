"use client";

import { Fragment, startTransition, useActionState, type FormEvent } from "react";
import { Button, FieldRow, Notice } from "@/components/form";
import type { ActionState } from "@/lib/admin/actions";
import type { Field, FormValues } from "@/lib/admin/fields";

type Action = (state: ActionState, form: FormData) => Promise<ActionState>;

type Props = { action: Action; fields: Field[]; values?: FormValues; choices?: { value: string; label: string }[]; label?: string };

export function ItemForm({ action, fields, values = {}, choices, label = "Save" }: Props) {
  const [state, submit, busy] = useActionState(action, {});

  // Sending it this way keeps what was typed when something needs a fix.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(() => submit(form));
  }

  return (
    <form action={submit} onSubmit={onSubmit} noValidate className="grid max-w-[44rem] gap-5">
      {fields.map((field) => (
        <Fragment key={field.name}>
          {field.section ? <h2 className="title-3 border-line pt-6 not-first:mt-3 not-first:border-t first:pt-0">{field.section}</h2> : null}
          <FieldRow field={field} value={values[field.name]} error={state.errors?.[field.name]} choices={choices} />
        </Fragment>
      ))}
      {state.message ? <Notice tone={state.ok ? "success" : "danger"} title={state.message} /> : null}
      <Button type="submit" busy={busy} className="justify-self-start">{busy ? "Saving" : label}</Button>
    </form>
  );
}
