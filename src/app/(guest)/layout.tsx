import * as React from "react";
import { Suspense } from "react";
import { GuestNavbar } from "@/components/layout/GuestNavbar";
import { GuestFooter } from "@/components/layout/GuestFooter";
import { getOptionalServerAuthUser } from "@/features/auth/server-session";

async function AuthenticatedGuestNavbar() {
  const user = await getOptionalServerAuthUser();
  return <GuestNavbar isAuthenticated={Boolean(user)} />;
}

export default function GuestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Suspense fallback={<GuestNavbar />}>
        <AuthenticatedGuestNavbar />
      </Suspense>
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <GuestFooter />
    </div>
  );
}
