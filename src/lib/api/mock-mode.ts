/**
 * Controls whether offline development mock fixtures may be used as fallbacks.
 * Per D-005 (P2.2): Mock fixtures are allowed ONLY when NODE_ENV !== "production"
 * AND NEXT_PUBLIC_USE_MOCKS === "true". Never active in production.
 */
export function isMockModeEnabled(): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    process.env.NEXT_PUBLIC_USE_MOCKS === "true"
  );
}
