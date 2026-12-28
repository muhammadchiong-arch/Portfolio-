"use client";

import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";
import { LinkRows } from "@/components/admin/link-rows";
import type { Field, FieldValue } from "@/lib/admin/fields";
import type { LinkValue } from "@/lib/admin/links";

export function Notice({ tone, title, children }: { tone: "success" | "danger"; title: string; children?: ReactNode }) {
  const Icon = tone === "danger" ? CircleAlert : CircleCheck;
  return (
    <div className={`dp-notice dp-notice--${tone}`} role={tone === "danger" ? "alert" : "status"}>
      <Icon size={20} strokeWidth={1.75} aria-hidden className="dp-icon" />
      <div><p className="control">{title}</p>{children ? <p className="small dp-secondary">{children}</p> : null}</div>
    </div>
  );
}

export function Button({ variant = "primary", size, busy, className = "", children, ...props }: ComponentProps<"button"> & { variant?: "primary" | "secondary" | "quiet" | "danger"; size?: "sm"; busy?: boolean }) {
  const classes = ["dp-button control", `dp-button--${variant}`, size && "dp-button--sm", className];
  return (
    <button type="button" {...props} className={classes.filter(Boolean).join(" ")} disabled={props.disabled || busy} aria-busy={busy || undefined}>
      {busy ? <LoaderCircle size={18} strokeWidth={1.75} aria-hidden className="dp-icon dp-spin" /> : null}
      {children}
    </button>
  );
}

type FieldRowProps = {
  field: Field;
  value?: FieldValue;
  error?: string;
  choices?: { value: string; label: string }[];
  inputProps?: ComponentProps<"input">;
};

/** One field of any type, with its label above and its help or error below. */
export function FieldRow({ field, value, error, choices = [], inputProps }: FieldRowProps) {
  const id = useId();
  const note = error ?? field.help;
  const shared = {
    id, name: field.name, required: field.required, className: "dp-input body",
    "aria-invalid": error ? true : undefined, "aria-describedby": note ? `${id}-note` : undefined,
  };
  const text = typeof value === "string" ? value : "";
  const noteLine = note ? (
    <p id={`${id}-note`} className={`dp-note small ${error ? "dp-note--error" : ""}`}>
      {error ? <CircleAlert size={16} strokeWidth={1.75} aria-hidden className="dp-icon" /> : null}{note}
    </p>
  ) : null;

  if (field.type === "checkbox")
    return (
      <div className="grid gap-1">
        <label className="control flex min-h-11 items-center gap-3">
          <input id={id} name={field.name} type="checkbox" defaultChecked={value === true} className="size-5 accent-(--accent)" aria-describedby={shared["aria-describedby"]} />
          {field.label}
        </label>
        {noteLine}
      </div>
    );

  if (field.type === "links")
    return (
      <fieldset aria-describedby={shared["aria-describedby"]}>
        <legend className="control mb-2">{field.label}<span className="dp-optional small"> (optional)</span></legend>
        <LinkRows name={field.name} kinds={field.options ?? []} value={Array.isArray(value) ? (value as LinkValue[]) : []} />
        {noteLine}
      </fieldset>
    );

  if (field.type === "skills") {
    const picked = Array.isArray(value) ? (value as string[]) : [];
    return (
      <fieldset>
        <legend className="control mb-2">{field.label}</legend>
        <div className="flex flex-wrap gap-x-5">
          {choices.map((choice) => (
            <label key={choice.value} className="small flex min-h-11 items-center gap-2">
              <input name={field.name} value={choice.value} type="checkbox" defaultChecked={picked.includes(choice.value)} className="size-5 accent-(--accent)" />
              {choice.label}
            </label>
          ))}
        </div>
        {noteLine}
      </fieldset>
    );
  }

  return (
    <div className="dp-field">
      <label className="control" htmlFor={id}>{field.label}{field.required || field.type === "choice" ? null : <span className="dp-optional small"> (optional)</span>}</label>
      {field.type === "textarea" || field.type === "lines" ? (
        <textarea {...shared} rows={field.type === "lines" ? 5 : 3} maxLength={field.max} defaultValue={text} />
      ) : field.type === "select" || field.type === "choice" ? (
        <select {...shared} defaultValue={text}>
          {field.type === "select" && !(field.required && text) ? <option value="">{field.required ? "Choose one" : "None"}</option> : null}
          {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      ) : (
        <input {...shared} type={field.type} maxLength={field.type === "date" ? undefined : field.max} defaultValue={text} {...inputProps} />
      )}
      {noteLine}
    </div>
  );
}
