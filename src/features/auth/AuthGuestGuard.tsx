import * as React from "react";
import { Suspense } from "react";
import { getOptionalServerAuthUser } from "./server-session";
import { AlreadyAuthenticatedCard } from "./AlreadyAuthenticatedCard";

async function AuthGuestGuardInner({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getOptionalServerAuthUser();

  if (user) {
    return (
      <Suspense
        fallback={<div className="bg-muted/30 h-56 animate-pulse rounded-[10px]" />}
      >
        <AlreadyAuthenticatedCard user={user} />
      </Suspense>
    );
  }

  return <>{children}</>;
}

/**
 * AuthGuestGuard.
 * Wraps guest-only auth pages (/login, /register, /forgot-password, /session-expired)
 * behind a Next.js 16 <Suspense> boundary (compatible with cacheComponents: true).
 * Shows AlreadyAuthenticatedCard when a verified session exists; otherwise renders children.
 */
export function AuthGuestGuard({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={<div className="bg-muted/30 h-64 animate-pulse rounded-[10px]" />}
    >
      <AuthGuestGuardInner>{children}</AuthGuestGuardInner>
    </Suspense>
  );
}
