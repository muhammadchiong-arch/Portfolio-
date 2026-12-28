/** Kept apart from fields.ts, so the browser does not have to download the checks that run on the server. */
export type LinkValue = { kind: string; label: string; url: string };
export const MAX_LINKS = 10;
