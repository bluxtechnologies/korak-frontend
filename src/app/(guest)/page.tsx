import * as React from "react";
import type { Metadata } from "next";
import { HeroSection } from "@/components/guest/HeroSection";
import { ServicesBentoSection } from "@/components/landing/ServicesBentoSection";
import { ContactSection } from "@/components/landing/ContactSection";

const DESCRIPTION =
  "Buy airtime and data, get virtual numbers, trade gift cards and subscribe to VPN service with Korak Digitals.";

export const metadata: Metadata = {
  title: "Digital Services. Simplified.",
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Korak Digitals — Digital Services. Simplified.",
    description: DESCRIPTION,
    url: "/",
    siteName: "Korak Digitals",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Korak Digitals — Digital Services. Simplified.",
    description: DESCRIPTION,
  },
};

export default function GuestHomePage() {
  return (
    <>
      <HeroSection />
      <ServicesBentoSection />
      <ContactSection />
    </>
  );
}