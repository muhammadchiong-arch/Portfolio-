import { z } from "zod";

export type FieldType = "text" | "textarea" | "lines" | "select" | "checkbox" | "choice" | "date" | "url" | "email" | "skills";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  max?: number;
  help?: string;
  options?: { value: string; label: string }[];
};

export type FieldValue = string | string[] | boolean | null;
export type FormValues = Record<string, FieldValue>;
export type FieldErrors = Record<string, string>;

const webAddress = z.url({ protocol: /^https?$/, hostname: z.regexes.domain });
const splitLines = (text: string) => text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

function readOne(field: Field, form: FormData): { value: FieldValue | Date; error?: string } {
  if (field.type === "checkbox") return { value: form.get(field.name) === "on" };
  if (field.type === "skills") return { value: form.getAll(field.name).map(String) };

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
    case "lines":
      return { value: splitLines(text) };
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
