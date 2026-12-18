import type { Metadata } from "next";
import { connection } from "next/server";
import { PageContainer } from "@/components/layout/PageContainer";
import { getRentalNumbers } from "@/features/numbers/api";
import { NumbersView } from "@/features/numbers";

export const metadata: Metadata = {
  title: "Virtual Numbers & OTP Verification | Korak Digitals",
  description:
    "Temporary 20-minute SMS verification numbers and private rental lines for WhatsApp, Telegram, Google, OpenAI, and global apps.",
};

export default async function NumbersPage() {
  await connection();
  const rentals = await getRentalNumbers();

  return (
    <PageContainer>
      <NumbersView initialMode="otp" initialRentals={rentals} />
    </PageContainer>
  );
}
