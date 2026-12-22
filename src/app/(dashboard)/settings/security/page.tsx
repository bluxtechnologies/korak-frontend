import type { Metadata } from "next";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { PageContainer } from "@/components/layout/PageContainer";
import { ROUTES } from "@/config/navigation";
import { SettingsView } from "@/features/settings";

export const metadata: Metadata = {
  title: "Password & Security | Korak Digitals",
  description:
    "Manage your device verification, account password, and security audit log.",
};

export default function SecuritySettingsPage() {
  return (
    <PageContainer className="py-4 sm:py-8">
      <div className="mx-auto w-full max-w-xl space-y-5">
        <SubpageHeader
          title="Password & Security"
          description="Protect your account with OTP verification, password updates, and activity logs."
          fallbackHref={ROUTES.SETTINGS}
          backLabel="Back to Settings"
        />

        <SettingsView defaultTab="security" />
      </div>
    </PageContainer>
  );
}
