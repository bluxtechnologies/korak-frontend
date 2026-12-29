import * as React from "react";
import type { Metadata } from "next";
import { AboutPageView } from "@/components/guest/AboutPageView";

const DESCRIPTION =
  "Learn about KORAK by Korak Digitals — our mission, brand principles, and how we bring everyday digital services together in one reliable platform.";

export const metadata: Metadata = {
  title: "About Us",
  description: DESCRIPTION,
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Us — Korak Digitals",
    description: DESCRIPTION,
    url: "/about",
    siteName: "Korak Digitals",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "About Us — Korak Digitals",
    description: DESCRIPTION,
  },
};

export default function AboutPage() {
  return <AboutPageView />;
}
