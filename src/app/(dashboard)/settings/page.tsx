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
    <PageContainer className="py-4 sm:py-8">
      <div className="mx-auto w-full max-w-xl space-y-5">
        <SubpageHeader
          title="Settings & Security"
          description="Manage your profile, security, and connected devices."
          fallbackHref={ROUTES.MENU}
          backLabel="Back to Menu"
        />

        <SettingsView defaultTab="profile" />
      </div>
    </PageContainer>
  );
}
