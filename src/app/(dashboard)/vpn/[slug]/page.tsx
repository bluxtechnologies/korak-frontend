import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import { VpnPlanDetailView } from "@/features/vpn";

export interface VpnPlanDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: VpnPlanDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const readable = decodeURIComponent(slug)
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

  return {
    title: `${readable || "VPN Plan"} | Korak Digitals`,
    description:
      "Review VPN subscription plan details and complete your purchase from your Korak wallet.",
  };
}

export default async function VpnPlanDetailPage({
  params,
}: VpnPlanDetailPageProps) {
  const { slug } = await params;

  return (
    <PageContainer>
      <VpnPlanDetailView slug={slug} />
    </PageContainer>
  );
}
