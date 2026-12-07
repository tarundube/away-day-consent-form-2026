/** Consent reference shown to the traveller, e.g. `TVM5X1K2Q`. */
export function createReferenceId(now: number = Date.now()): string {
  return `TV${now.toString(36).toUpperCase()}`;
}
