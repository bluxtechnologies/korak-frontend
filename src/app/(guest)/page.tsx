import * as React from "react";
import type { Metadata } from "next";
import { HeroSection } from "@/components/guest/HeroSection";
import { HowItWorksSection } from "@/components/guest/HowItWorksSection";
import { SecurityTrustSection } from "@/components/guest/SecurityTrustSection";
import { ClosingCtaSection } from "@/components/guest/ClosingCtaSection";
import { ServicesBentoSection } from "@/components/landing/ServicesBentoSection";
import { ContactSection } from "@/components/landing/ContactSection";

const DESCRIPTION =
  "Buy airtime and data, get virtual numbers, trade gift cards and subscribe to VPN service with Korak Digitals.";

export const metadata: Metadata = {
  title: "Make every move easier.",
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: "KORAK by Korak Digitals — Make every move easier.",
    description: DESCRIPTION,
    url: "/",
    siteName: "Korak Digitals",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "KORAK by Korak Digitals — Make every move easier.",
    description: DESCRIPTION,
  },
};

export default function GuestHomePage() {
  return (
    <>
      <HeroSection />
      <ServicesBentoSection />
      <HowItWorksSection />
      <SecurityTrustSection />
      <ContactSection />
      <ClosingCtaSection />
    </>
  );
}