import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/PageContainer";
import { TransactionDetailView } from "@/features/transactions";

export interface TransactionDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: TransactionDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const decoded = decodeURIComponent(id);
  return {
    title: `Transaction ${decoded} | Korak Digitals`,
    description: `Transaction ledger details for ${decoded}.`,
  };
}

export default async function TransactionDetailPage({
  params,
}: TransactionDetailPageProps) {
  const { id } = await params;

  return (
    <PageContainer>
      <TransactionDetailView transactionId={id} />
    </PageContainer>
  );
}
