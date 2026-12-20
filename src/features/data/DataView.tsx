"use client";

import * as React from "react";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { ServiceUnavailable } from "@/components/shared/ServiceUnavailable";
import { ROUTES } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { isMockModeEnabled } from "@/lib/api/mock-mode";
import { useServiceAvailability } from "@/features/services";
import { DataPurchaseForm } from "./DataPurchaseForm";
import { DataOrderSummary } from "./DataOrderSummary";
import {
  type DataOrderResult,
  type DataBundlePlan,
} from "./api";
import {
  getOverviewData,
  type OverviewData,
  MOCK_OVERVIEW_DATA,
} from "@/features/overview/api";
import { TELECOM_NETWORKS, type NetworkInfo } from "@/features/airtime/api";

export interface DataViewProps {
  className?: string;
}

export function DataView({ className }: DataViewProps) {
  const [walletBalance, setWalletBalance] = React.useState<number>(500000); // ₦5,000 default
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

  // Sync state between form and summary
  const [selectedNetwork, setSelectedNetwork] = React.useState<NetworkInfo>(
    TELECOM_NETWORKS[0]
  );
  const [selectedPlan, setSelectedPlan] = React.useState<DataBundlePlan | undefined>(
    undefined
  );
  const [recipientPhone, setRecipientPhone] = React.useState<string>("");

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
    <div className={cn("space-y-6 sm:space-y-8", className)} data-testid="data-view">
      {/* 1. Standardised Subpage Header */}
      <SubpageHeader
        title="Mobile Data"
        description="Choose a data bundle for your recipient."
        fallbackHref={ROUTES.SERVICES}
        backLabel="Back to Services"
      />

      {/* Main 2-Column Interface (Reference 1) */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left Column: Purchase Form */}
        <div className="lg:col-span-7 xl:col-span-8">
          <DataPurchaseForm
            walletBalance={walletBalance}
            onOrderCompleted={handleOrderCompleted}
            onServiceUnavailable={handleApiError}
            onSelectionChange={({ network, plan, phone }) => {
              setSelectedNetwork(network);
              setSelectedPlan(plan);
              setRecipientPhone(phone);
            }}
          />
        </div>

        {/* Right Column: Order Summary Panel */}
        <div className="lg:col-span-5 xl:col-span-4">
          <DataOrderSummary
            network={selectedNetwork}
            plan={selectedPlan}
            recipientPhone={recipientPhone}
            walletBalance={walletBalance}
          />
        </div>
      </div>
    </div>
  );
}
