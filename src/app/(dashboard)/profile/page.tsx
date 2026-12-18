import type { Metadata } from "next";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { PageContainer } from "@/components/layout/PageContainer";
import { ROUTES } from "@/config/navigation";
import { SettingsView } from "@/features/settings";

export const metadata: Metadata = {
  title: "Profile | Korak Digitals",
  description: "View and edit your personal profile and account credentials.",
};

export default function ProfilePage() {
  return (
    <PageContainer>
      <SubpageHeader
        title="My Profile"
        description="View and update your personal information and contact details."
        fallbackHref={ROUTES.MENU}
        backLabel="Back to Menu"
      />

      <div className="mt-6">
        <SettingsView defaultTab="profile" />
      </div>
    </PageContainer>
  );
}
