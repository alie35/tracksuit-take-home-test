export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; kind: "validation"; fieldErrors: Record<string, string[]> }
  | { ok: false; kind: "database"; message: string };
