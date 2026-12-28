"use client";

import { CircleCheck, Send } from "lucide-react";
import { startTransition, useActionState, useLayoutEffect, useRef, type FormEvent } from "react";
import { Button, FieldRow, Notice } from "@/components/form";
import { sendMessage } from "@/lib/contact-action";

export function ContactForm({ services }: { services: { id: string; title: string }[] }) {
  const [state, submit, busy] = useActionState(sendMessage, {});
  const box = useRef<HTMLDivElement>(null);
  const notice = useRef<HTMLDivElement>(null);
  const answered = useRef(state);

  // Each answer from the server moves the keyboard and the screen reader to what matters now, once.
  // Coming back to this page later runs this again, and must not jump here.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    if (!state.ok) el.style.minHeight = "";
    if (answered.current !== state) {
      answered.current = state;
      const next = state.ok ? notice.current : el.querySelector<HTMLElement>('[aria-invalid="true"]') ?? el.querySelector<HTMLElement>("[type=submit]");
      next?.focus();
    }
    const sent = notice.current;
    return () => { if (sent) sent.dataset.seen = ""; };
  }, [state]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    // Error lines go away when the message is sent. This keeps the panel as tall as it was.
    if (box.current) box.current.style.minHeight = `${box.current.getBoundingClientRect().height}px`;
    startTransition(() => submit(form));
  }

  return (
    <div ref={box} className="dp-send" data-sent={state.ok ? "" : undefined}>
      <form action={submit} onSubmit={onSubmit} noValidate inert={state.ok} className="grid gap-4">
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <FieldRow field={{ name: "name", label: "Your name", type: "text", required: true, max: 100 }} error={state.errors?.name} inputProps={{ autoComplete: "name" }} />
          <FieldRow field={{ name: "email", label: "Email", type: "email", required: true, max: 200 }} error={state.errors?.email} inputProps={{ autoComplete: "email" }} />
        </div>
        {services.length ? (
          <FieldRow field={{ name: "serviceId", label: "What is it about?", type: "choice", options: [{ value: "", label: "Something else" }, ...services.map((s) => ({ value: s.id, label: s.title }))] }} />
        ) : null}
        <FieldRow field={{ name: "message", label: "Message", type: "textarea", required: true, max: 4000 }} error={state.errors?.message} />
        <div className="hidden" aria-hidden="true">
          <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>
        {state.message ? <Notice tone="danger" title={state.message} /> : null}
        <Button type="submit" busy={busy} className="justify-self-start">
          {busy ? null : <Send size={18} strokeWidth={1.75} aria-hidden className="dp-icon" />}{busy ? "Sending" : "Send message"}
        </Button>
      </form>
      {state.ok ? (
        <div ref={notice} tabIndex={-1} role="status" className="dp-sent">
          <CircleCheck size={48} strokeWidth={1.5} aria-hidden className="dp-icon" />
          <p className="title-3">Message sent</p>
          <p className="body dp-secondary">Thanks for writing. I will reply to the email you gave.</p>
        </div>
      ) : null}
    </div>
  );
}
