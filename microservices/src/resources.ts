import { SQLiteError } from "bun:sqlite";
import { asc, eq } from "drizzle-orm";
import { db } from "./db/client";
import { resources } from "./db/schema";

type ResourceRow = typeof resources.$inferSelect;
type ResourceInput = Pick<ResourceRow, "code" | "name">;

export class CodeAlreadyExistsError extends Error {
  constructor() {
    super("Code already exists");
  }
}

function toProduct(row: ResourceRow) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    isAvailable: row.isActive,
    createdAt: row.createdAt.toISOString(),
  };
}

function handleWriteError(error: unknown): never {
  const sqliteError = error instanceof Error && error.cause instanceof SQLiteError
    ? error.cause
    : error;
  if (
    sqliteError instanceof SQLiteError &&
    sqliteError.code === "SQLITE_CONSTRAINT_UNIQUE" &&
    sqliteError.message.includes("resources.code")
  ) {
    throw new CodeAlreadyExistsError();
  }
  throw error;
}

export function listResources(database = db) {
  return database.select().from(resources).orderBy(asc(resources.code)).all().map(toProduct);
}

export function getResourceById(database: typeof db, id: string) {
  const row = database.select().from(resources).where(eq(resources.id, id)).get();
  return row && toProduct(row);
}

export function createResource(database: typeof db, input: ResourceInput) {
  try {
    const row = database.insert(resources).values({
      id: crypto.randomUUID(),
      code: input.code.trim(),
      name: input.name.trim(),
      createdAt: new Date(),
    }).returning().get();
    return toProduct(row);
  } catch (error) {
    return handleWriteError(error);
  }
}

export function updateResource(
  database: typeof db,
  id: string,
  input: ResourceInput & { isAvailable: boolean },
) {
  try {
    const row = database.update(resources).set({
      code: input.code.trim(),
      name: input.name.trim(),
      isActive: input.isAvailable,
    }).where(eq(resources.id, id)).returning().get();
    return row && toProduct(row);
  } catch (error) {
    return handleWriteError(error);
  }
}

export function deleteResource(database: typeof db, id: string) {
  return database.delete(resources)
    .where(eq(resources.id, id))
    .returning({ id: resources.id })
    .get();
}
