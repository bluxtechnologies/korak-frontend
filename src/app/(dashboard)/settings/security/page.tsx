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
    <PageContainer>
      <SubpageHeader
        title="Password & Security"
        description="Configure two-factor email OTP device verification, update your password, and monitor security activity."
        fallbackHref={ROUTES.SETTINGS}
        backLabel="Back to Settings"
      />

      <div className="mt-6">
        <SettingsView defaultTab="security" />
      </div>
    </PageContainer>
  );
}
