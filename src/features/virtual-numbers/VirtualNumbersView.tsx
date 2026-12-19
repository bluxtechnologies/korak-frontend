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
  MessageSquareText,
  RefreshCw,
  Search,
  ShieldAlert,
  Wallet,
  Wrench,
} from "lucide-react";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { showToast } from "@/components/ui/sonner";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { useOptionalWallet } from "@/features/wallet/context";
import { getSafeErrorMessage } from "@/lib/api/errors";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { ActiveSmsTerminal } from "./ActiveSmsTerminal";
import {
  getServiceUnavailableMessage,
  getSmsActivation,
  getSmsCountries,
  getSmsOffers,
  getSmsOperators,
  getSmsServices,
  isServiceUnavailableError,
  purchaseSmsActivation,
  type SmsActivation,
  type SmsCountry,
  type SmsOffer,
  type SmsOffersMap,
  type SmsOperator,
  type SmsService,
} from "./api";

export interface VirtualNumbersViewProps {
  initialServices?: SmsService[];
  initialCountries?: SmsCountry[];
  initialActivation?: SmsActivation | null;
  className?: string;
}

/**
 * Main Virtual Numbers Purchase & Live OTP Console (/virtual-numbers).
 * - Step 1: Select Platform / Service
 * - Step 2: Select Country (with live NGN price & stock), optional Operator ("any" default)
 * - Step 3: Purchase Confirmation & Live Active Number Card
 */
export function VirtualNumbersView({
  initialServices,
  initialCountries,
  initialActivation = null,
  className,
}: VirtualNumbersViewProps) {
  const searchParams = useSearchParams();
  const refParam = searchParams?.get("ref");
  const walletContext = useOptionalWallet();

  const [services, setServices] = React.useState<SmsService[]>(initialServices ?? []);
  const [countries, setCountries] = React.useState<SmsCountry[]>(
    (initialCountries ?? []).filter((c) => c.visible !== false)
  );
  const [offersMap, setOffersMap] = React.useState<SmsOffersMap>({});
  const [operators, setOperators] = React.useState<SmsOperator[]>([]);

  const [serviceSearch, setServiceSearch] = React.useState("");
  const [countrySearch, setCountrySearch] = React.useState("");

  const [selectedService, setSelectedService] = React.useState<SmsService | null>(null);
  const [selectedCountry, setSelectedCountry] = React.useState<SmsCountry | null>(null);
  const [selectedOperator, setSelectedOperator] = React.useState<string>("any");

  const [activeActivation, setActiveActivation] = React.useState<SmsActivation | null>(
    initialActivation
  );

  const [isLoadingCatalog, setIsLoadingCatalog] = React.useState<boolean>(
    !initialServices || !initialCountries
  );
  const [isLoadingOffers, setIsLoadingOffers] = React.useState(false);
  const [isLoadingOperators, setIsLoadingOperators] = React.useState(false);
  const [isLoadingRef, setIsLoadingRef] = React.useState(false);
  const [isPurchasing, setIsPurchasing] = React.useState(false);

  const [maintenanceMessage, setMaintenanceMessage] = React.useState<string | null>(null);
  const [catalogError, setCatalogError] = React.useState<string | null>(null);
  const [purchaseError, setPurchaseError] = React.useState<string | null>(null);

  const loadCatalog = React.useCallback(async () => {
    setIsLoadingCatalog(true);
    setCatalogError(null);
    setMaintenanceMessage(null);

    try {
      const [svcList, countryList] = await Promise.all([
        getSmsServices(),
        getSmsCountries(),
      ]);
      setServices(svcList);
      setCountries(countryList.filter((c) => c.visible !== false));
    } catch (err) {
      if (isServiceUnavailableError(err)) {
        setMaintenanceMessage(
          getServiceUnavailableMessage(
            err,
            "Virtual Numbers is temporarily unavailable for maintenance."
          )
        );
      } else {
        setCatalogError(
          getSafeErrorMessage(
            err,
            "Unable to load Virtual Numbers catalog right now."
          )
        );
      }
    } finally {
      setIsLoadingCatalog(false);
    }
  }, []);

  // Load initial catalog if not provided
  React.useEffect(() => {
    if (!initialServices || !initialCountries) {
      void loadCatalog();
    }
  }, [initialServices, initialCountries, loadCatalog]);

  // Load ?ref=... activation if navigated from /virtual-numbers/history
  React.useEffect(() => {
    if (!refParam) return;
    if (activeActivation?.reference === refParam) return;

    let ignore = false;
    setIsLoadingRef(true);
    getSmsActivation(refParam)
      .then((act) => {
        if (!ignore) {
          setActiveActivation(act);
        }
      })
      .catch((err) => {
        if (!ignore) {
          showToast.error(
            "Activation Not Found",
            getSafeErrorMessage(err, "Could not load that virtual number activation.")
          );
        }
      })
      .finally(() => {
        if (!ignore) setIsLoadingRef(false);
      });

    return () => {
      ignore = true;
    };
  }, [refParam, activeActivation?.reference]);

  const filteredServices = React.useMemo(() => {
    const q = serviceSearch.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q)
    );
  }, [services, serviceSearch]);

  const filteredCountries = React.useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return countries;
    return countries.filter((c) => c.name.toLowerCase().includes(q));
  }, [countries, countrySearch]);

  // Fetch live NGN offers for selected service across top visible filtered countries
  const visibleCountryIdsKey = React.useMemo(() => {
    return filteredCountries
      .slice(0, 20)
      .map((c) => c.id)
      .join(",");
  }, [filteredCountries]);

  React.useEffect(() => {
    if (!selectedService || !visibleCountryIdsKey) return;

    let ignore = false;
    setIsLoadingOffers(true);

    getSmsOffers({
      services: selectedService.code,
      countries: visibleCountryIdsKey,
    })
      .then((map) => {
        if (ignore) return;
        setOffersMap((prev) => ({
          ...prev,
          [selectedService.code]: {
            ...(prev[selectedService.code] ?? {}),
            ...(map[selectedService.code] ?? {}),
          },
        }));
      })
      .catch((err) => {
        if (!ignore && isServiceUnavailableError(err)) {
          setMaintenanceMessage(
            getServiceUnavailableMessage(
              err,
              "Virtual Numbers is temporarily unavailable for maintenance."
            )
          );
        }
      })
      .finally(() => {
        if (!ignore) setIsLoadingOffers(false);
      });

    return () => {
      ignore = true;
    };
  }, [selectedService, visibleCountryIdsKey]);

  // Fetch operators when both service and country are selected
  React.useEffect(() => {
    if (!selectedService || !selectedCountry) {
      setOperators([]);
      setSelectedOperator("any");
      return;
    }

    let ignore = false;
    setIsLoadingOperators(true);
    setSelectedOperator("any");

    getSmsOperators({
      service_code: selectedService.code,
      country_id: selectedCountry.id,
    })
      .then((ops) => {
        if (!ignore) {
          setOperators(ops);
        }
      })
      .catch(() => {
        if (!ignore) {
          setOperators([{ code: "any", name: "Any Operator" }]);
        }
      })
      .finally(() => {
        if (!ignore) setIsLoadingOperators(false);
      });

    return () => {
      ignore = true;
    };
  }, [selectedService, selectedCountry]);

  const currentOffer: SmsOffer | null =
    selectedService && selectedCountry
      ? offersMap[selectedService.code]?.[String(selectedCountry.id)] ?? null
      : null;

  const walletBalanceKobo = walletContext?.balance ?? null;
  const hasInsufficientBalance =
    walletBalanceKobo !== null &&
    currentOffer !== null &&
    walletBalanceKobo < currentOffer.amount_kobo;

  const handlePurchase = async () => {
    if (!selectedService || !selectedCountry || isPurchasing) return;

    setIsPurchasing(true);
    setPurchaseError(null);

    try {
      const created = await purchaseSmsActivation({
        service_code: selectedService.code,
        service_name: selectedService.name,
        country_id: selectedCountry.id,
        country_name: selectedCountry.name,
        operator: selectedOperator || "any",
      });

      setActiveActivation(created);
      if (walletContext && walletContext.balance >= created.amount) {
        walletContext.refreshWallet().catch(() => {
          // Non-blocking refresh
        });
      }
      showToast.success(
        "Virtual Number Assigned",
        `${created.phone_number} is ready for ${created.service_name}.`
      );
    } catch (err) {
      if (isServiceUnavailableError(err)) {
        setMaintenanceMessage(
          getServiceUnavailableMessage(
            err,
            "Virtual Numbers is temporarily unavailable for maintenance."
          )
        );
        return;
      }

      const msg = getSafeErrorMessage(
        err,
        "Unable to purchase a virtual number right now."
      );
      setPurchaseError(msg);
      showToast.error("Purchase Failed", msg);
    } finally {
      setIsPurchasing(false);
    }
  };

  return (
    <div className={cn("space-y-6", className)} data-testid="virtual-numbers-view">
      {/* Header with Activation History Link */}
      <SubpageHeader
        title="Virtual Numbers"
        description="Instant temporary phone numbers for SMS OTP verification across global platforms."
        fallbackHref={ROUTES.SERVICES}
        backLabel="Back to Services"
        actions={
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-border bg-card h-9 gap-1.5 rounded-[10px] px-3.5 text-xs font-semibold"
          >
            <Link href={ROUTES.VIRTUAL_NUMBERS_HISTORY}>
              <History className="size-3.5" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
              <span>Activation History</span>
              <ArrowRight className="size-3.5" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      {/* 503 Maintenance / Unavailable State */}
      {maintenanceMessage && (
        <Card
          className="border-warning-border bg-warning-surface rounded-[10px] border shadow-none"
          data-testid="sms-maintenance-card"
        >
          <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
            <div className="bg-warning/15 text-warning flex size-12 items-center justify-center rounded-[10px]">
              <Wrench className="size-6" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
            </div>
            <div className="space-y-1 max-w-md">
              <h2 className="text-foreground text-base font-bold">
                Virtual Numbers Temporarily Unavailable
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {maintenanceMessage}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void loadCatalog()}
              className="border-border bg-card mt-1 h-9 gap-1.5 rounded-[10px] text-xs font-semibold"
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              <span>Check Again</span>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Loading Referenced Activation */}
      {isLoadingRef && (
        <Card className="border-border bg-card rounded-[10px] border p-6 shadow-none">
          <div className="flex items-center gap-3 text-sm">
            <Loader2 className="text-primary size-4 animate-spin" aria-hidden="true" />
            <span className="text-muted-foreground">Loading activation details...</span>
          </div>
        </Card>
      )}

      {/* Step 3 Active Number & Live OTP Console */}
      {!maintenanceMessage && activeActivation && (
        <ActiveSmsTerminal
          activation={activeActivation}
          onActivationChange={setActiveActivation}
          onServiceUnavailable={setMaintenanceMessage}
          onBuyAnother={() => {
            setActiveActivation(null);
            setPurchaseError(null);
          }}
        />
      )}

      {/* Catalog Error State */}
      {!maintenanceMessage && catalogError && !isLoadingCatalog && (
        <Card className="border-border bg-card rounded-[10px] border p-6 text-center shadow-none">
          <div className="mx-auto max-w-md space-y-3">
            <AlertCircle className="text-destructive mx-auto size-8" aria-hidden="true" />
            <p className="text-foreground text-sm font-semibold">{catalogError}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void loadCatalog()}
              className="border-border bg-card rounded-[10px]"
            >
              Try Again
            </Button>
          </div>
        </Card>
      )}

      {/* Main Purchase Steps (Hidden when Maintenance or loading catalog error) */}
      {!maintenanceMessage && !catalogError && !activeActivation && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 8 columns: Step 1 & Step 2 */}
          <div className="space-y-6 lg:col-span-8">
            {/* Step 1: Select Platform / Service */}
            <Card className="border-border bg-card rounded-[10px] border shadow-none">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-foreground text-base font-bold">
                      1. Select Platform / Service
                    </CardTitle>
                    <CardDescription className="text-muted-foreground text-xs">
                      Choose the app or platform you want to receive an OTP for.
                    </CardDescription>
                  </div>
                  <div className="relative w-full sm:w-56">
                    <Search
                      className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <Input
                      type="search"
                      placeholder="Search platforms..."
                      aria-label="Search platforms"
                      value={serviceSearch}
                      onChange={(e) => setServiceSearch(e.target.value)}
                      className="h-9 pl-8 text-xs"
                    />
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                {isLoadingCatalog ? (
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, idx) => (
                      <Skeleton key={idx} className="h-12 rounded-[10px]" />
                    ))}
                  </div>
                ) : filteredServices.length === 0 ? (
                  <p className="text-muted-foreground py-6 text-center text-xs">
                    No platforms match &ldquo;{serviceSearch}&rdquo;.
                  </p>
                ) : (
                  <div
                    className="grid max-h-72 grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3"
                    role="listbox"
                    aria-label="Supported platforms"
                  >
                    {filteredServices.map((svc) => {
                      const isSelected = selectedService?.code === svc.code;
                      return (
                        <button
                          key={svc.code}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setSelectedService(svc);
                            setSelectedCountry(null);
                            setPurchaseError(null);
                          }}
                          className={cn(
                            "focus-visible:ring-ring flex items-center gap-2.5 rounded-[10px] border px-3 py-2.5 text-left text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none cursor-pointer",
                            isSelected
                              ? "border-primary bg-primary/10 text-primary-text font-semibold"
                              : "border-border bg-background hover:bg-muted/60 text-foreground"
                          )}
                        >
                          <MessageSquareText
                            className={cn(
                              "size-4 shrink-0",
                              isSelected ? "text-primary-text" : "text-muted-foreground"
                            )}
                            strokeWidth={NAV_ICON_STROKE_WIDTH}
                            aria-hidden="true"
                          />
                          <span className="truncate">{svc.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Step 2: Select Country, Live NGN Price, Stock & Operator */}
            <Card className="border-border bg-card rounded-[10px] border shadow-none">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-foreground text-base font-bold">
                      2. Select Country &amp; Operator
                    </CardTitle>
                    <CardDescription className="text-muted-foreground text-xs">
                      {selectedService
                        ? `Live NGN pricing and stock for ${selectedService.name}.`
                        : "Select a platform above to view live country pricing and stock."}
                    </CardDescription>
                  </div>
                  <div className="relative w-full sm:w-56">
                    <Search
                      className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <Input
                      type="search"
                      placeholder="Search countries..."
                      aria-label="Search countries"
                      disabled={!selectedService}
                      value={countrySearch}
                      onChange={(e) => setCountrySearch(e.target.value)}
                      className="h-9 pl-8 text-xs"
                    />
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {!selectedService ? (
                  <div className="border-border bg-muted/30 rounded-[10px] border border-dashed py-8 text-center">
                    <Globe
                      className="text-muted-foreground mx-auto mb-2 size-6"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <p className="text-muted-foreground text-xs">
                      Choose a platform in Step 1 first.
                    </p>
                  </div>
                ) : filteredCountries.length === 0 ? (
                  <p className="text-muted-foreground py-6 text-center text-xs">
                    No countries match &ldquo;{countrySearch}&rdquo;.
                  </p>
                ) : (
                  <div
                    className="grid max-h-80 grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2"
                    role="listbox"
                    aria-label="Available countries"
                  >
                    {filteredCountries.slice(0, 30).map((country) => {
                      const offer =
                        offersMap[selectedService.code]?.[String(country.id)];
                      const isSelected = selectedCountry?.id === country.id;
                      const outOfStock = offer && offer.available_count <= 0;

                      return (
                        <button
                          key={country.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          disabled={Boolean(outOfStock)}
                          onClick={() => {
                            setSelectedCountry(country);
                            setPurchaseError(null);
                          }}
                          className={cn(
                            "focus-visible:ring-ring flex items-center justify-between gap-2 rounded-[10px] border px-3.5 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
                            isSelected
                              ? "border-primary bg-primary/10"
                              : "border-border bg-background hover:bg-muted/60"
                          )}
                        >
                          <div className="min-w-0">
                            <p
                              className={cn(
                                "truncate text-xs font-semibold",
                                isSelected ? "text-primary-text" : "text-foreground"
                              )}
                            >
                              {country.name}
                            </p>
                            <p className="text-muted-foreground text-[11px]">
                              {offer
                                ? `${offer.available_count.toLocaleString()} available`
                                : isLoadingOffers
                                  ? "Checking stock..."
                                  : "Tap to check offer"}
                            </p>
                          </div>

                          <span
                            className={cn(
                              "shrink-0 text-xs font-bold",
                              isSelected ? "text-primary-text" : "text-foreground"
                            )}
                          >
                            {offer ? offer.formatted_price : "—"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Optional Telecom Operator Selector */}
                {selectedService && selectedCountry && (
                  <div className="border-border flex flex-col gap-2 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <label
                        htmlFor="sms-operator-select"
                        className="text-foreground text-xs font-semibold"
                      >
                        Preferred Operator (Optional)
                      </label>
                      <p className="text-muted-foreground text-[11px]">
                        Defaults to Any Operator for highest availability.
                      </p>
                    </div>

                    <Select
                      value={selectedOperator}
                      onValueChange={setSelectedOperator}
                      disabled={isLoadingOperators}
                    >
                      <SelectTrigger
                        id="sms-operator-select"
                        className="bg-card h-9 w-full rounded-[10px] text-xs sm:w-52"
                      >
                        <SelectValue placeholder="Any Operator" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any Operator</SelectItem>
                        {operators
                          .filter((op) => (op.code || op.name) && op.code !== "any")
                          .map((op) => {
                            const val = String(op.code ?? op.id ?? op.name);
                            return (
                              <SelectItem key={val} value={val}>
                                {op.name || val}
                              </SelectItem>
                            );
                          })}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right 4 columns: Step 3 Purchase Confirmation Summary */}
          <div className="lg:col-span-4">
            <Card className="border-border bg-card sticky top-20 rounded-[10px] border shadow-none">
              <CardHeader className="border-border border-b pb-4">
                <CardTitle className="text-foreground text-base font-bold">
                  3. Order Summary
                </CardTitle>
                <CardDescription className="text-muted-foreground text-xs">
                  Review your selection before purchasing.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4 p-5">
                <dl className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground">Platform</dt>
                    <dd className="text-foreground font-semibold">
                      {selectedService?.name ?? "Not selected"}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground">Country</dt>
                    <dd className="text-foreground font-semibold">
                      {selectedCountry?.name ?? "Not selected"}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground">Operator</dt>
                    <dd className="text-foreground font-medium capitalize">
                      {selectedOperator || "any"}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground">Available Stock</dt>
                    <dd className="text-foreground font-medium">
                      {currentOffer
                        ? currentOffer.available_count.toLocaleString()
                        : "—"}
                    </dd>
                  </div>

                  <div className="border-border flex items-center justify-between gap-2 border-t pt-2.5">
                    <dt className="text-foreground font-semibold">Total to Pay</dt>
                    <dd
                      className="text-primary-text text-base font-bold"
                      data-testid="summary-price"
                    >
                      {currentOffer ? currentOffer.formatted_price : "₦0.00"}
                    </dd>
                  </div>

                  {walletBalanceKobo !== null && (
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <dt className="text-muted-foreground flex items-center gap-1">
                        <Wallet className="size-3" aria-hidden="true" />
                        <span>Wallet Balance</span>
                      </dt>
                      <dd className="text-foreground font-medium">
                        {formatCurrency(walletBalanceKobo, "NGN")}
                      </dd>
                    </div>
                  )}
                </dl>

                {/* Insufficient Balance Warning */}
                {hasInsufficientBalance && (
                  <div
                    role="alert"
                    className="border-warning-border bg-warning-surface rounded-[10px] border p-3 text-xs"
                  >
                    <p className="text-foreground font-semibold">
                      Insufficient wallet balance
                    </p>
                    <p className="text-muted-foreground mt-0.5">
                      Top up your wallet to purchase this number.
                    </p>
                    <Link
                      href={ROUTES.WALLET}
                      className="text-primary-text mt-1.5 inline-block font-semibold underline underline-offset-2"
                    >
                      Fund Wallet &rarr;
                    </Link>
                  </div>
                )}

                {/* Purchase Error Banner */}
                {purchaseError && (
                  <div
                    role="alert"
                    data-testid="purchase-error-alert"
                    className="border-destructive/30 bg-destructive-surface text-destructive flex items-start gap-2 rounded-[10px] border p-3 text-xs leading-relaxed"
                  >
                    <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <span>{purchaseError}</span>
                  </div>
                )}

                <Button
                  type="button"
                  onClick={() => void handlePurchase()}
                  disabled={
                    !selectedService ||
                    !selectedCountry ||
                    !currentOffer ||
                    currentOffer.available_count <= 0 ||
                    hasInsufficientBalance ||
                    isPurchasing
                  }
                  isLoading={isPurchasing}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 h-11 w-full rounded-[10px] text-sm font-semibold"
                >
                  {isPurchasing ? "Assigning Number..." : "Get Virtual Number"}
                </Button>

                <p className="text-muted-foreground text-center text-[11px] leading-relaxed">
                  Numbers are billed immediately upon assignment. Cancelled
                  numbers are not refunded.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
