"use client";

import { Trash2 } from "lucide-react";
import { useRef, useTransition } from "react";
import { Button } from "@/components/form";

type Props = { action: () => Promise<void>; title: string; text: string; label: string; small?: boolean };

/** A delete button that always asks first. */
export function ConfirmButton({ action, title, text, label, small }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, start] = useTransition();
  return (
    <>
      <Button variant="danger" size={small ? "sm" : undefined} onClick={() => dialog.current?.showModal()}>
        <Trash2 size={18} strokeWidth={1.75} aria-hidden className="dp-icon" />{label}
      </Button>
      <dialog ref={dialog} aria-label={title} className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl border border-line bg-surface p-6 text-ink shadow-(--shadow-overlay) backdrop:bg-black/60">
        <h2 className="title-3">{title}</h2>
        <p className="small dp-secondary mt-3">{text}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button variant="secondary" autoFocus disabled={busy} onClick={() => dialog.current?.close()}>Keep it</Button>
          <Button variant="danger" busy={busy} onClick={() => start(async () => { await action(); dialog.current?.close(); })}>Delete</Button>
        </div>
      </dialog>
    </>
  );
}
