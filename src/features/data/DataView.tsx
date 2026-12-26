"use client";

import * as React from "react";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { ServiceUnavailable } from "@/components/shared/ServiceUnavailable";
import { ROUTES } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { isMockModeEnabled } from "@/lib/api/mock-mode";
import { useServiceAvailability } from "@/features/services";
import { useOptionalWallet } from "@/features/wallet/context";
import { DataPurchaseForm } from "./DataPurchaseForm";
import { type DataOrderResult } from "./api";
import {
  getOverviewData,
  type OverviewData,
  MOCK_OVERVIEW_DATA,
} from "@/features/overview/api";

export interface DataViewProps {
  className?: string;
}

export function DataView({ className }: DataViewProps) {
  const walletContext = useOptionalWallet();
  const [walletBalance, setWalletBalance] = React.useState<number>(
    walletContext?.wallet?.balance ?? 0
  );
  const {
    isUnavailable,
    isRetrying,
    unavailableInfo,
    checkAvailability,
    handleApiError,
  } = useServiceAvailability("data", {
    headline: "Mobile Data Service Unavailable",
    message:
      "Mobile data bundles are currently undergoing scheduled maintenance. Please check back shortly.",
  });

  React.useEffect(() => {
    getOverviewData()
      .then((data: OverviewData) => {
        if (data?.wallet?.balance !== undefined) {
          setWalletBalance(data.wallet.balance);
        }
      })
      .catch(() => {
        setWalletBalance(
          isMockModeEnabled() ? MOCK_OVERVIEW_DATA.wallet.balance : 0
        );
      });
  }, []);

  const handleOrderCompleted = (order: DataOrderResult) => {
    setWalletBalance((prev) => Math.max(0, prev - order.amount * 100));
  };

  if (isUnavailable) {
    return (
      <div className={cn("space-y-6 sm:space-y-8", className)} data-testid="data-view">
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
    <div
      className={cn("mx-auto w-full max-w-xl space-y-5", className)}
      data-testid="data-view"
    >
      {/* 1. Standardised Subpage Header */}
      <SubpageHeader
        title="Mobile Data"
        description="Instant data bundles across all networks."
        fallbackHref={ROUTES.SERVICES}
        backLabel="Back to Services"
      />

      {/* 2. Single-Column App-Like Purchase Card */}
      <DataPurchaseForm
        walletBalance={walletBalance}
        onOrderCompleted={handleOrderCompleted}
        onServiceUnavailable={handleApiError}
      />
    </div>
  );
}
