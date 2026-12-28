import { z } from "zod";
import { MAX_LINKS, type LinkValue } from "@/lib/admin/links";

export type FieldType = "text" | "textarea" | "lines" | "select" | "checkbox" | "choice" | "date" | "url" | "email" | "skills" | "links";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  max?: number;
  help?: string;
  /** For lines: how many are allowed when there are any, and how long each may be. */
  lines?: { min: number; max: number; length: number };
  /** Starts a new part of the form with this heading. */
  section?: string;
  options?: { value: string; label: string }[];
};

export type FieldValue = string | string[] | LinkValue[] | boolean | null;
export type FormValues = Record<string, FieldValue>;
export type FieldErrors = Record<string, string>;

const webAddress = z.url({ protocol: /^https?$/, hostname: z.regexes.domain });
const splitLines = (text: string) => text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

/** Rows of kind, label and address. Rows left fully empty are dropped. */
function readLinks(field: Field, form: FormData): { value: LinkValue[]; error?: string } {
  const column = (part: string) => form.getAll(`${field.name}.${part}`).map((value) => (typeof value === "string" ? value.trim() : ""));
  const [kinds, labels, urls] = [column("kind"), column("label"), column("url")];
  const value = urls.map((url, i) => ({ kind: kinds[i] ?? "", label: labels[i] ?? "", url })).filter((link) => link.label || link.url);
  if (value.length > MAX_LINKS) return { value, error: `Use at most ${MAX_LINKS} links.` };
  const bad = value.findIndex((link) => !link.label || link.label.length > 80 || link.url.length > 500 || !webAddress.safeParse(link.url).success || !field.options?.some((o) => o.value === link.kind));
  return bad < 0 ? { value } : { value, error: `Link ${bad + 1} needs a name of up to 80 characters and a full address that starts with https://` };
}

function readOne(field: Field, form: FormData): { value: FieldValue | Date; error?: string } {
  if (field.type === "checkbox") return { value: form.get(field.name) === "on" };
  if (field.type === "skills") return { value: form.getAll(field.name).map(String) };

  if (field.type === "links") return readLinks(field, form);

  const raw = form.get(field.name);
  const text = typeof raw === "string" ? raw.trim() : "";
  const max = field.max ?? (field.type === "lines" || field.type === "textarea" ? 4000 : 200);

  if (field.type === "choice") return { value: text === "yes" ? true : text === "no" ? false : null };
  if (!text) {
    if (field.required) return { value: "", error: `${field.label} is needed.` };
    return { value: field.type === "lines" ? [] : null };
  }
  if (text.length > max) return { value: text, error: `Use at most ${max} characters. You have ${text.length}.` };

  switch (field.type) {
    case "lines": {
      const value = splitLines(text);
      const { min, max: most, length } = field.lines ?? { min: 0, max: Infinity, length: Infinity };
      if (value.length < min || value.length > most) return { value, error: `Use ${min} to ${most} lines, or leave it empty. You have ${value.length}.` };
      const long = value.findIndex((line) => line.length > length);
      return long < 0 ? { value } : { value, error: `Line ${long + 1} is too long. Use at most ${length} characters.` };
    }
    case "select":
      return field.options?.some((option) => option.value === text) ? { value: text } : { value: text, error: "Pick one from the list." };
    case "date": {
      const date = new Date(`${text}T00:00:00Z`);
      const valid = /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
      return valid ? { value: date } : { value: text, error: "Pick a real date." };
    }
    case "url":
      return webAddress.safeParse(text).success ? { value: text } : { value: text, error: "Enter a full web address that starts with https://" };
    case "email":
      return z.email().safeParse(text).success ? { value: text } : { value: text, error: "Enter a full email, like name@example.com." };
    default:
      return { value: text };
  }
}

/** Checks a submitted form against its fields. Anything that is not a listed field is ignored. */
export function parseFields(fields: Field[], form: FormData) {
  const data: Record<string, FieldValue | Date> = {};
  const errors: FieldErrors = {};
  for (const field of fields) {
    const { value, error } = readOne(field, form);
    if (error) errors[field.name] = error;
    data[field.name] = value;
  }
  return { data, errors, ok: Object.keys(errors).length === 0 };
}

/** Turns a database row into what the form shows. */
export function toFormValues(fields: Field[], row: Record<string, unknown>): FormValues {
  return Object.fromEntries(
    fields.map(({ name, type }) => {
      const value = row[name];
      if (value instanceof Date) return [name, value.toISOString().slice(0, 10)];
      if (type === "lines") return [name, ((value as string[] | undefined) ?? []).join("\n")];
      if (type === "choice") return [name, value === true ? "yes" : value === false ? "no" : ""];
      return [name, (value ?? "") as FieldValue];
    }),
  );
}

export function slugify(text: string) {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}
