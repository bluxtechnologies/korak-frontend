"use client";

import * as React from "react";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { ServiceUnavailable } from "@/components/shared/ServiceUnavailable";
import { ROUTES } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { useServiceAvailability } from "@/features/services";
import { AirtimePurchaseForm } from "./AirtimePurchaseForm";
import type { AirtimeOrderResult } from "./api";
import { getOverviewData, type OverviewData } from "@/features/overview/api";

export interface AirtimeViewProps {
  className?: string;
}

export function AirtimeView({ className }: AirtimeViewProps) {
  const [walletBalance, setWalletBalance] = React.useState<number>(0);
  const {
    isUnavailable,
    isRetrying,
    unavailableInfo,
    checkAvailability,
    handleApiError,
  } = useServiceAvailability("airtime", {
    headline: "Airtime Service Unavailable",
    message:
      "Airtime recharge is currently undergoing scheduled maintenance. Please check back shortly.",
  });

  React.useEffect(() => {
    getOverviewData()
      .then((data: OverviewData) => {
        if (data?.wallet?.balance !== undefined) {
          setWalletBalance(data.wallet.balance);
        }
      })
      .catch(() => {
        setWalletBalance(0);
      });
  }, []);

  const handleOrderCompleted = (order: AirtimeOrderResult) => {
    // Deduct from wallet balance locally
    setWalletBalance((prev) => Math.max(0, prev - order.final_amount * 100));
  };

  if (isUnavailable) {
    return (
      <div className={cn("space-y-6 sm:space-y-8", className)} data-testid="airtime-view">
        <ServiceUnavailable
          headline={unavailableInfo?.headline}
          message={unavailableInfo?.message}
          onRetry={checkAvailability}
          isRetrying={isRetrying}
        />
      </div>
    );
  }

  return (
    <div className={cn("space-y-6 sm:space-y-8", className)} data-testid="airtime-view">
      {/* 1. Standardised Subpage Header */}
      <SubpageHeader
        title="Airtime"
        description="Buy airtime for any supported network."
        fallbackHref={ROUTES.SERVICES}
        backLabel="Back to Services"
      />

      {/* 2. Main 2-Column Content Area */}
      <AirtimePurchaseForm
        walletBalance={walletBalance}
        onOrderCompleted={handleOrderCompleted}
        onServiceUnavailable={handleApiError}
      />
    </div>
  );
}
