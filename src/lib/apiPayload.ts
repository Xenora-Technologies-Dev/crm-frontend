/** Convert empty strings to null so optional API fields validate and persist correctly. */
export function nullifyEmptyStrings<T extends Record<string, unknown>>(payload: T): T {
  const result = { ...payload } as Record<string, unknown>;
  for (const key of Object.keys(result)) {
    if (result[key] === '') {
      result[key] = null;
    }
  }
  return result as T;
}

/** Normalize datetime-local values (YYYY-MM-DDTHH:mm) to ISO-8601 for the API. */
export function toIsoDateTime(value: string | undefined | null): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toISOString();
}
