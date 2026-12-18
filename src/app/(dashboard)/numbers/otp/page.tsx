import type { Metadata } from "next";
import { connection } from "next/server";
import { PageContainer } from "@/components/layout/PageContainer";
import { getRentalNumbers } from "@/features/numbers/api";
import { NumbersView } from "@/features/numbers";

export const metadata: Metadata = {
  title: "One-Time SMS OTP Verification Numbers | Korak Digitals",
  description:
    "Temporary 20-minute SMS verification numbers for WhatsApp, Telegram, Google, OpenAI, and global apps.",
};

export default async function NumbersOtpPage() {
  await connection();
  const rentals = await getRentalNumbers();

  return (
    <PageContainer>
      <NumbersView initialMode="otp" initialRentals={rentals} />
    </PageContainer>
  );
}
