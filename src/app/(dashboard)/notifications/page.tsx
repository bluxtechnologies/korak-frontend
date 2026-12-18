import type { Metadata } from "next";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { PageContainer } from "@/components/layout/PageContainer";
import { ROUTES } from "@/config/navigation";
import { NotificationsView } from "@/features/notifications";

export const metadata: Metadata = {
  title: "Notifications | Korak Digitals",
  description:
    "View your account activity, order updates, and security notifications.",
};

export default function NotificationsPage() {
  return (
    <PageContainer>
      <SubpageHeader
        title="Notifications"
        description="Stay informed about your orders, wallet activity, and account security."
        fallbackHref={ROUTES.OVERVIEW}
        backLabel="Back to Home"
      />

      <div className="mt-6">
        <NotificationsView />
      </div>
    </PageContainer>
  );
}
