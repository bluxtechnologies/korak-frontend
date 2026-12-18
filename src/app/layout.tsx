import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { SessionEventListener } from "@/features/auth/SessionEventListener";
import { AppPageLoader } from "@/components/shared/AppPageLoader";
import { PwaInstallProvider } from "@/components/shared/pwa";
import { NetworkStatusMonitor } from "@/components/shared/network";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    template: "%s — Korak Digitals",
    default: "Korak Digitals — Digital Services & Marketplace",
  },
  description:
    "Buy airtime and data, get virtual numbers, trade gift cards and subscribe to VPN service with Korak Digitals.",
  icons: {
    icon: [
      {
        url: "/logos/favicon-primary.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/logos/favicon-light.png",
        media: "(prefers-color-scheme: dark)",
      },
    ],
    shortcut: "/logos/favicon-primary.png",
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Korak Digitals",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f6fa" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1120" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="korak-app-canvas flex min-h-full flex-col font-sans"
        suppressHydrationWarning
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <PwaInstallProvider>
            <AppPageLoader />
            <SessionEventListener />
            <NetworkStatusMonitor />
            {children}
            <Toaster />
          </PwaInstallProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
