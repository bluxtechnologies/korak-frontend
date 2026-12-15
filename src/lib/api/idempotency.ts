/**
 * Generates a unique idempotency key for money-moving or order-creating POST requests (Doc 06 §7).
 */
export function generateIdempotencyKey(prefix = "idem"): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    try {
      return crypto.randomUUID();
    } catch {
      // Fallback if randomUUID is restricted
    }
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}
