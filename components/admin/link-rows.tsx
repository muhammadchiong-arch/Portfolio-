"use client";

import { Plus, X } from "lucide-react";
import { useRef, useState } from "react";
import { MAX_LINKS, type LinkValue } from "@/lib/admin/links";

type Props = { name: string; kinds: { value: string; label: string }[]; value: LinkValue[] };

/** A short list of links. Each row sends its kind, name and address under the same three names. */
export function LinkRows({ name, kinds, value }: Props) {
  const next = useRef(value.length);
  const [rows, setRows] = useState(() => value.map((link, key) => ({ ...link, key })));
  const box = useRef<HTMLDivElement>(null);

  function remove(key: number) {
    setRows(rows.filter((row) => row.key !== key));
    // The button that was pressed is gone, so the focus moves to one that stays.
    box.current?.querySelector<HTMLButtonElement>("[data-add]")?.focus();
  }

  return (
    <div ref={box} className="mb-2 grid gap-4">
      {rows.map((row, i) => (
        <div key={row.key} role="group" aria-label={`Link ${i + 1}`} className="grid items-center gap-2 sm:grid-cols-[11rem_1fr_1.4fr_auto]">
          <select name={`${name}.kind`} defaultValue={row.kind} aria-label="Kind" className="dp-input body">
            {kinds.map((kind) => <option key={kind.value} value={kind.value}>{kind.label}</option>)}
          </select>
          <input name={`${name}.label`} defaultValue={row.label} maxLength={80} placeholder="Name" aria-label="Name" className="dp-input body" />
          <input name={`${name}.url`} type="url" defaultValue={row.url} maxLength={500} placeholder="https://" aria-label="Address" className="dp-input body" />
          <button type="button" className="dp-button dp-button--quiet dp-button--icon" aria-label={`Remove link ${i + 1}`} onClick={() => remove(row.key)}><X size={18} strokeWidth={1.75} aria-hidden className="dp-icon" /></button>
        </div>
      ))}
      <button type="button" data-add className="dp-button dp-button--secondary dp-button--sm control justify-self-start" aria-disabled={rows.length >= MAX_LINKS} onClick={() => rows.length < MAX_LINKS && setRows([...rows, { key: next.current++, kind: kinds[0]?.value ?? "", label: "", url: "" }])}>
        <Plus size={18} strokeWidth={1.75} aria-hidden className="dp-icon" />Add a link
      </button>
    </div>
  );
}
