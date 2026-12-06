
/**
 * Run a database read and return `fallback` if it throws (e.g. the table has
 * not been created yet because `prisma db push` hasn't run). Public pages must
 * never 500 because optional content is missing.
 */
export async function safe<T>(label: string, fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    console.error(`[db:${label}]`, (e as Error).message?.split("\n").slice(-1)[0]);
    return fallback;
  }
}
