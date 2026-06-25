/**
 * Result type for fallible operations — explicit success/error, no thrown
 * surprises across boundaries (imports, AI calls, DB matches). See §1.3.
 */
export type Result<T, E = Error> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E }

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value })

export const err = <E>(error: E): Result<never, E> => ({ ok: false, error })
