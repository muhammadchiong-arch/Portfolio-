import "server-only";
import { resources, type ResourceKey } from "@/lib/admin/resources";
import { db } from "@/lib/db";

export type Row = { id: string; position: number; published: boolean; updatedAt: Date } & Record<string, unknown>;

/** The few database calls that every list shares. */
type Table = {
  findMany(args?: object): Promise<Row[]>;
  findUnique(args: object): Promise<Row | null>;
  create(args: object): Promise<Row>;
  update(args: object): Promise<Row>;
  delete(args: object): Promise<Row>;
  count(args?: object): Promise<number>;
};

export const table = (key: ResourceKey) => db[resources[key].model] as unknown as Table;

export const listOrder = (key: ResourceKey) =>
  key === "skills" ? [{ category: "asc" }, { position: "asc" }] : [{ position: "asc" }, { createdAt: "asc" }];
