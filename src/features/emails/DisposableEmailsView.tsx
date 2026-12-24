"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Globe,
  History,
  Loader2,
  Mail,
  Minus,
  Plus,
  RefreshCw,
  Search,
  Wallet,
} from "lucide-react";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { ServiceUnavailable } from "@/components/shared/ServiceUnavailable";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { showToast } from "@/components/ui/sonner";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { useOptionalWallet } from "@/features/wallet/context";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { ServiceBrandIcon } from "@/features/virtual-numbers/CatalogIcons";
import { ActiveEmailTerminal } from "./ActiveEmailTerminal";
import {
  getEmailActivation,
  getEmailDomains,
  getEmailErrorDetails,
  isEmailServiceUnavailableError,
  purchaseEmailActivation,
  purchaseEmailBatch,
  type EmailActivation,
  type EmailDomainOffer,
} from "./api";

const POPULAR_SITES = [
  "telegram.com",
  "instagram.com",
  "openai.com",
  "google.com",
  "discord.com",
  "tiktok.com",
];

export interface DisposableEmailsViewProps {
  initialDomains?: EmailDomainOffer[];
  initialActivations?: EmailActivation[];
  className?: string;
}

export function DisposableEmailsView({
  initialDomains,
  initialActivations = [],
  className,
}: DisposableEmailsViewProps) {
  const searchParams = useSearchParams();
  const refParam = searchParams?.get("ref");
  const walletContext = useOptionalWallet();

  const [siteInput, setSiteInput] = React.useState("telegram.com");
  const [activeSite, setActiveSite] = React.useState("telegram.com");
  const [domains, setDomains] = React.useState<EmailDomainOffer[]>(
    initialDomains ?? []
  );
  const [selectedDomainName, setSelectedDomainName] = React.useState<string>(
    initialDomains?.find((d) => d.count > 0)?.name ?? ""
  );
  const [quantity, setQuantity] = React.useState<number>(1);

  const [activations, setActivations] =
    React.useState<EmailActivation[]>(initialActivations);
  const [isLoadingDomains, setIsLoadingDomains] = React.useState(
    !initialDomains
  );
  const [isLoadingRef, setIsLoadingRef] = React.useState(false);
  const [isPurchasing, setIsPurchasing] = React.useState(false);

  const [maintenanceMessage, setMaintenanceMessage] = React.useState<
    string | null
  >(null);
  const [domainError, setDomainError] = React.useState<string | null>(null);
  const [purchaseError, setPurchaseError] = React.useState<string | null>(null);
  const [purchaseErrorCode, setPurchaseErrorCode] = React.useState<
    string | null
  >(null);

  const fetchDomainsForSite = React.useCallback(async (targetSite: string) => {
    const cleanSite = targetSite.trim();
    if (!cleanSite) return;

    setIsLoadingDomains(true);
    setDomainError(null);
    setMaintenanceMessage(null);
    setActiveSite(cleanSite);

    try {
      const list = await getEmailDomains(cleanSite);
      setDomains(list);
      const firstInStock = list.find((d) => d.count > 0);
      setSelectedDomainName(firstInStock?.name ?? list[0]?.name ?? "");
    } catch (err) {
      if (isEmailServiceUnavailableError(err)) {
        setMaintenanceMessage(
          getEmailErrorDetails(
            err,
            "Disposable Emails is temporarily unavailable for maintenance."
          ).message
        );
      } else {
        setDomainError(
          getEmailErrorDetails(
            err,
            "Unable to load available email domains right now."
          ).message
        );
      }
      setDomains([]);
    } finally {
      setIsLoadingDomains(false);
    }
  }, []);

  // Load domains on mount if not pre-supplied
  React.useEffect(() => {
    if (!initialDomains) {
      void fetchDomainsForSite("telegram.com");
    }
  }, [initialDomains, fetchDomainsForSite]);

  // Load activation if ?ref= is provided
  React.useEffect(() => {
    if (!refParam) return;
    let ignore = false;
    setIsLoadingRef(true);
    getEmailActivation(refParam)
      .then((item) => {
        if (!ignore && item) {
          setActivations([item]);
        }
      })
      .catch((err) => {
        if (!ignore) {
          showToast.error(
            "Unable to Load Email",
            getEmailErrorDetails(err, "Unable to load email activation.")
              .message
          );
        }
      })
      .finally(() => {
        if (!ignore) setIsLoadingRef(false);
      });
    return () => {
      ignore = true;
    };
  }, [refParam]);

  const selectedDomain = React.useMemo(
    () => domains.find((d) => d.name === selectedDomainName) ?? null,
    [domains, selectedDomainName]
  );

  const walletBalanceKobo = walletContext?.wallet?.balance ?? 0;
  const totalCostKobo = selectedDomain
    ? selectedDomain.price_kobo * quantity
    : 0;
  const isInsufficientBalance =
    Boolean(walletContext?.wallet) &&
    selectedDomain !== null &&
    totalCostKobo > walletBalanceKobo;

  const handleSiteSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void fetchDomainsForSite(siteInput);
  };

  const handlePurchase = async () => {
    if (!selectedDomain || selectedDomain.count <= 0) return;

    setIsPurchasing(true);
    setPurchaseError(null);
    setPurchaseErrorCode(null);

    try {
      if (quantity === 1) {
        const created = await purchaseEmailActivation({
          site: activeSite,
          domain: selectedDomain.name,
        });
        setActivations([created]);
        showToast.success(
          "Email Allocated",
          `Ready to receive verification codes on ${created.email_address}.`
        );
      } else {
        const batch = await purchaseEmailBatch({
          site: activeSite,
          domain: selectedDomain.name,
          count: quantity,
        });
        setActivations(batch.activations);
        showToast.success(
          "Batch Emails Allocated",
          `${batch.activations.length} disposable email(s) are ready.`
        );
      }
      void walletContext?.refreshWallet?.();
    } catch (err) {
      if (isEmailServiceUnavailableError(err)) {
        setMaintenanceMessage(
          getEmailErrorDetails(
            err,
            "Disposable Emails is temporarily unavailable for maintenance."
          ).message
        );
      } else {
        const details = getEmailErrorDetails(
          err,
          "Unable to allocate disposable email right now."
        );
        setPurchaseError(details.message);
        setPurchaseErrorCode(details.code);
      }
    } finally {
      setIsPurchasing(false);
    }
  };

  const handleActivationUpdated = React.useCallback(
    (updated: EmailActivation) => {
      setActivations((prev) =>
        prev.map((item) =>
          item.reference === updated.reference ? updated : item
        )
      );
    },
    []
  );

  const handleActivationAdded = React.useCallback((created: EmailActivation) => {
    setActivations((prev) => [created, ...prev]);
  }, []);

  if (maintenanceMessage) {
    return (
      <div
        className={cn("mx-auto w-full max-w-xl space-y-5", className)}
        data-testid="disposable-emails-view"
      >
        <SubpageHeader
          title="Disposable Emails"
          description="Instant temporary email addresses for OTP verification."
          fallbackHref={ROUTES.SERVICES}
          backLabel="Back to Services"
        />
        <ServiceUnavailable
          headline="Disposable Emails Unavailable"
          message={maintenanceMessage}
          onRetry={() => void fetchDomainsForSite(activeSite)}
        />
      </div>
    );
  }

  return (
    <div
      className={cn("mx-auto w-full max-w-xl space-y-5", className)}
      data-testid="disposable-emails-view"
    >
      <SubpageHeader
        title="Disposable Emails"
        description="Instant temporary email addresses for account verification."
        fallbackHref={ROUTES.SERVICES}
        backLabel="Back to Services"
        rightAction={
          <Link
            href={ROUTES.DISPOSABLE_EMAILS_HISTORY}
            title="History"
            aria-label="Email activation history"
            className="flex size-10 items-center justify-center rounded-full border border-border/80 bg-card/85 text-foreground hover:border-primary/40 hover:text-primary-text transition-colors"
          >
            <History className="size-4" strokeWidth={NAV_ICON_STROKE_WIDTH} />
          </Link>
        }
      />

      {isLoadingRef && (
        <div className="rounded-[20px] border border-border bg-card p-6 space-y-3">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-14 w-full" />
        </div>
      )}

      {/* Active Live Email OTP Terminal */}
      {activations.length > 0 && (
        <ActiveEmailTerminal
          activations={activations}
          onActivationUpdated={handleActivationUpdated}
          onActivationAdded={handleActivationAdded}
          onNewOrder={() => setActivations([])}
          onWalletMutated={() => void walletContext?.refreshWallet?.()}
        />
      )}

      {/* Purchase Form Card */}
      {activations.length === 0 && (
        <div className="rounded-[20px] border border-border/80 bg-card/90 p-5 sm:p-6 shadow-xs backdrop-blur-md space-y-5">
          {/* Wallet Balance Pill */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              1. Target Website
            </span>
            {walletContext?.wallet && (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-2.5 py-1 text-xs">
                <Wallet
                  className="size-3.5 text-muted-foreground"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                />
                <span className="text-muted-foreground">Balance:</span>
                <span className="font-mono font-bold text-foreground tabular-nums">
                  {formatCurrency(walletBalanceKobo, "NGN")}
                </span>
              </div>
            )}
          </div>

          {/* Site Input + Quick Chips */}
          <form onSubmit={handleSiteSearchSubmit} className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 flex items-center justify-center">
                  {siteInput.trim() ? (
                    <ServiceBrandIcon
                      code=""
                      name={siteInput}
                      className="size-5 rounded-[5px]"
                    />
                  ) : (
                    <Globe className="size-4 text-muted-foreground" />
                  )}
                </div>
                <input
                  type="text"
                  value={siteInput}
                  onChange={(e) => setSiteInput(e.target.value)}
                  placeholder="e.g. telegram.com, instagram.com"
                  maxLength={120}
                  aria-label="Target website domain"
                  className="h-11 w-full rounded-[12px] border border-border bg-background/80 pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>
              <Button
                type="submit"
                variant="outline"
                disabled={isLoadingDomains || !siteInput.trim()}
                className="h-11 rounded-[12px] px-4 text-xs font-semibold gap-1.5 shrink-0"
              >
                {isLoadingDomains ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Search className="size-4" />
                )}
                <span>Check</span>
              </Button>
            </div>

            {/* Popular Sites Chips */}
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_SITES.map((site) => {
                const isSelected = activeSite.toLowerCase() === site;
                return (
                  <button
                    key={site}
                    type="button"
                    onClick={() => {
                      setSiteInput(site);
                      void fetchDomainsForSite(site);
                    }}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                      isSelected
                        ? "border-primary bg-primary/15 text-foreground font-semibold"
                        : "border-border bg-background/60 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <ServiceBrandIcon
                      code=""
                      name={site}
                      className="size-4 rounded-[4px]"
                    />
                    <span>{site}</span>
                  </button>
                );
              })}
            </div>
          </form>

          {/* Step 2: Domains List */}
          <div className="space-y-3 pt-1 border-t border-border/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                2. Select Email Domain
              </span>
              <span className="text-[11px] text-muted-foreground">
                For <strong className="text-foreground">{activeSite}</strong>
              </span>
            </div>

            {isLoadingDomains ? (
              <div className="grid grid-cols-2 gap-2.5">
                <Skeleton className="h-20 rounded-[12px]" />
                <Skeleton className="h-20 rounded-[12px]" />
              </div>
            ) : domainError ? (
              <div className="rounded-[12px] border border-destructive/20 bg-destructive/10 p-3.5 text-xs text-destructive flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{domainError}</span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void fetchDomainsForSite(activeSite)}
                  className="rounded-[8px] h-7 text-xs shrink-0"
                >
                  <RefreshCw className="size-3 mr-1" />
                  Retry
                </Button>
              </div>
            ) : domains.length === 0 ? (
              <div className="rounded-[12px] border border-dashed border-border bg-muted/20 p-5 text-center text-xs text-muted-foreground">
                No email domains found for <strong>{activeSite}</strong>. Try
                another website.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {domains.map((domain) => {
                  const outOfStock = domain.count <= 0;
                  const isSelected = selectedDomainName === domain.name;

                  return (
                    <button
                      key={domain.name}
                      type="button"
                      disabled={outOfStock}
                      onClick={() => setSelectedDomainName(domain.name)}
                      aria-pressed={isSelected}
                      className={cn(
                        "flex items-center justify-between rounded-[12px] border p-3.5 text-left transition-all",
                        outOfStock &&
                          "cursor-not-allowed opacity-50 bg-muted/30 border-border",
                        !outOfStock && isSelected
                          ? "border-primary bg-primary/[0.08] ring-1 ring-primary/25"
                          : !outOfStock &&
                              "border-border bg-background/60 hover:border-primary/40"
                      )}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ServiceBrandIcon
                          code=""
                          name={domain.name}
                          className="size-7 rounded-[8px] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-foreground truncate">
                            @{domain.name}
                          </p>
                          <p className="text-[11px] text-muted-foreground mt-0.5">
                            {outOfStock
                              ? "Out of stock"
                              : `${domain.count.toLocaleString()} available`}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-foreground shrink-0 ml-2">
                        {formatCurrency(domain.price_kobo, "NGN")}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Step 3: Quantity (Single 1 or Batch 2-10) */}
          {selectedDomain && selectedDomain.count > 0 && (
            <div className="space-y-3 pt-1 border-t border-border/60">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                    3. Quantity (1 – 10)
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {quantity === 1
                      ? "Single email activation"
                      : `Batch order (${quantity} emails)`}
                  </span>
                </div>

                <div className="flex items-center gap-2 rounded-full border border-border bg-background/80 p-1">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex size-7 items-center justify-center rounded-full hover:bg-muted disabled:opacity-40"
                  >
                    <Minus className="size-3.5" />
                  </button>
                  <span
                    className="w-6 text-center font-mono text-xs font-bold text-foreground"
                    data-testid="email-quantity-value"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={quantity >= 10}
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    className="flex size-7 items-center justify-center rounded-full hover:bg-muted disabled:opacity-40"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Purchase Errors / Insufficient Balance */}
          {(purchaseError || isInsufficientBalance) && (
            <div className="rounded-[12px] border border-destructive/25 bg-destructive/5 p-3.5 text-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-destructive font-medium">
                <AlertCircle className="size-4 shrink-0" />
                <span>
                  {purchaseError ||
                    "Insufficient wallet balance for this purchase."}
                </span>
              </div>
              {(purchaseErrorCode === "insufficient_balance" ||
                isInsufficientBalance) && (
                <Link
                  href={ROUTES.WALLET}
                  className="shrink-0 font-bold text-primary-text underline hover:opacity-80"
                >
                  Fund Wallet
                </Link>
              )}
            </div>
          )}

          {/* Primary Purchase CTA */}
          <Button
            type="button"
            disabled={
              isPurchasing ||
              !selectedDomain ||
              selectedDomain.count <= 0 ||
              isInsufficientBalance
            }
            onClick={handlePurchase}
            className="h-12 w-full rounded-[12px] text-sm font-semibold gap-2"
          >
            {isPurchasing ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Allocating...</span>
              </>
            ) : (
              <>
                <Mail className="size-4" strokeWidth={NAV_ICON_STROKE_WIDTH} />
                <span>
                  {selectedDomain
                    ? `Get ${quantity === 1 ? "Email" : `${quantity} Emails`} · ${formatCurrency(totalCostKobo, "NGN")}`
                    : "Select a Domain"}
                </span>
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
