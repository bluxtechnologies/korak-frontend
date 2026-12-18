import type { Metadata } from "next";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { PageContainer } from "@/components/layout/PageContainer";
import { ROUTES } from "@/config/navigation";
import { SettingsView } from "@/features/settings";

export const metadata: Metadata = {
  title: "Account Settings & Security | Korak Digitals",
  description:
    "Manage your personal profile, security credentials, active sessions, and trusted devices.",
};

export default function SettingsPage() {
  return (
    <PageContainer>
      <SubpageHeader
        title="Settings & Security"
        description="Manage your account profile, password, active sessions, and remembered devices."
        fallbackHref={ROUTES.MENU}
        backLabel="Back to Menu"
      />

      <div className="mt-6">
        <SettingsView defaultTab="profile" />
      </div>
    </PageContainer>
  );
}
