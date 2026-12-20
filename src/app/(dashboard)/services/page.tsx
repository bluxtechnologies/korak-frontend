import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import { ServicesCatalogView } from "@/features/services";

export const metadata: Metadata = {
  title: "All Digital Services | Korak Digitals",
  description:
    "Explore the full catalog of Korak Digitals telecom, numbers, VPN, and social marketplace services.",
};

export default function ServicesCatalogPage() {
  return (
    <PageContainer>
      <ServicesCatalogView />
    </PageContainer>
  );
}
