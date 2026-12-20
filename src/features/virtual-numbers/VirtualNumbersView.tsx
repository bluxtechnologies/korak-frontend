"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Globe,
  Loader2,
  MessageSquareText,
  RefreshCw,
  ShieldAlert,
  Wallet,
  Wrench,
} from "lucide-react";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { SearchableSelect, type SearchableSelectOption } from "./SearchableSelect";
import {
  getServiceUnavailableMessage,
  getSmsActivation,
  getSmsCountries,
  getSmsOffers,
  getSmsOperators,
  getSmsPurchaseErrorDetails,
  getSmsServices,
  isPopularCountry,
  isPopularService,
  isServiceUnavailableError,
  purchaseSmsActivation,
  sortCountriesByPopularity,
  sortServicesByPopularity,
  type PurchaseSmsActivationPayload,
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
 * App-like Virtual Numbers Purchase & Live OTP Console (/virtual-numbers).
 * - Clean single-card flow:
 *   1. Platform / Service (Searchable select ranked by popularity)
 *   2. Country (Searchable select ranked by popularity with live NGN price & stock)
 *   3. Optional Operator ("any" default)
 *   4. Compact summary & primary purchase CTA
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

  const [services, setServices] = React.useState<SmsService[]>(() =>
    sortServicesByPopularity(Array.isArray(initialServices) ? initialServices : [])
  );
  const [countries, setCountries] = React.useState<SmsCountry[]>(() =>
    sortCountriesByPopularity(
      (Array.isArray(initialCountries) ? initialCountries : []).filter(
        (c) => c && c.visible !== false
      )
    )
  );
  const [offersMap, setOffersMap] = React.useState<SmsOffersMap>({});
  const [operators, setOperators] = React.useState<SmsOperator[]>([]);

  const [countrySearchQuery, setCountrySearchQuery] = React.useState("");
  const [selectedServiceCode, setSelectedServiceCode] = React.useState<string | null>(null);
  const [selectedCountryId, setSelectedCountryId] = React.useState<number | null>(null);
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
  const [purchaseErrorCode, setPurchaseErrorCode] = React.useState<string | null>(null);

  const loadCatalog = React.useCallback(async () => {
    setIsLoadingCatalog(true);
    setCatalogError(null);
    setMaintenanceMessage(null);

    try {
      const [svcList, countryList] = await Promise.all([
        getSmsServices(),
        getSmsCountries(),
      ]);
      const safeSvcs = Array.isArray(svcList) ? svcList : [];
      const safeCountries = Array.isArray(countryList) ? countryList : [];

      setServices(sortServicesByPopularity(safeSvcs));
      setCountries(
        sortCountriesByPopularity(
          safeCountries.filter((c) => c && c.visible !== false)
        )
      );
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

  const selectedService = React.useMemo(
    () => services.find((s) => s.code === selectedServiceCode) ?? null,
    [services, selectedServiceCode]
  );

  const selectedCountry = React.useMemo(
    () => countries.find((c) => c.id === selectedCountryId) ?? null,
    [countries, selectedCountryId]
  );

  // Determine top 20 country IDs (popular + currently searched) that don't yet have cached offers
  const visibleCountryIdsKey = React.useMemo(() => {
    const q = countrySearchQuery.trim().toLowerCase();
    const matching = q
      ? countries.filter((c) => (c.name || "").toLowerCase().includes(q))
      : countries;
    const svcOffers = selectedService
      ? offersMap[selectedService.code] ?? {}
      : {};
    return matching
      .slice(0, 20)
      .filter((c) => !svcOffers[String(c.id)])
      .map((c) => c.id)
      .join(",");
  }, [countries, countrySearchQuery, selectedService, offersMap]);

  // Fetch live NGN offers whenever platform or searched countries change
  React.useEffect(() => {
    if (!selectedService || !visibleCountryIdsKey) return;

    let ignore = false;
    setIsLoadingOffers(true);

    getSmsOffers({
      services: selectedService.code,
      countries: visibleCountryIdsKey,
    })
      .then((map) => {
        if (ignore || !map || typeof map !== "object") return;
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

  // Ensure selected country's offer is fetched if it wasn't in the first 20
  React.useEffect(() => {
    if (!selectedService || !selectedCountry) return;
    const alreadyFetched =
      offersMap[selectedService.code]?.[String(selectedCountry.id)];
    if (alreadyFetched) return;

    let ignore = false;
    getSmsOffers({
      services: selectedService.code,
      countries: String(selectedCountry.id),
    })
      .then((map) => {
        if (ignore || !map || typeof map !== "object") return;
        setOffersMap((prev) => ({
          ...prev,
          [selectedService.code]: {
            ...(prev[selectedService.code] ?? {}),
            ...(map[selectedService.code] ?? {}),
          },
        }));
      })
      .catch(() => {
        // Non-blocking
      });

    return () => {
      ignore = true;
    };
  }, [selectedService, selectedCountry, offersMap]);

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
          setOperators(Array.isArray(ops) ? ops : []);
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

  const serviceOptions: SearchableSelectOption[] = React.useMemo(
    () =>
      (Array.isArray(services) ? services : []).map((svc) => ({
        value: svc.code,
        label: svc.name,
        popular: isPopularService(svc),
        keywords: svc.code,
      })),
    [services]
  );

  const countryOptions: SearchableSelectOption[] = React.useMemo(() => {
    const svcOffers = selectedService
      ? offersMap[selectedService.code] ?? {}
      : {};
    return (Array.isArray(countries) ? countries : []).map((country) => {
      const offer = svcOffers[String(country.id)];
      const outOfStock = Boolean(offer && offer.available_count <= 0);
      return {
        value: String(country.id),
        label: country.name,
        sublabel: offer
          ? `${offer.available_count.toLocaleString()} available`
          : isLoadingOffers
            ? "Checking stock..."
            : undefined,
        rightText: offer ? offer.formatted_price : undefined,
        popular: isPopularCountry(country),
        disabled: outOfStock,
      };
    });
  }, [countries, selectedService, offersMap, isLoadingOffers]);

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
    setPurchaseErrorCode(null);

    try {
      const payload: PurchaseSmsActivationPayload = {
        service_code: selectedService.code,
        service_name: selectedService.name,
        country_id: selectedCountry.id,
        country_name: selectedCountry.name,
        ...(selectedOperator && selectedOperator !== "any"
          ? { operator: selectedOperator }
          : {}),
      };

      const created = await purchaseSmsActivation(payload);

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
      const details = getSmsPurchaseErrorDetails(err);

      if (isServiceUnavailableError(err) || details.code === "service_unavailable") {
        setMaintenanceMessage(details.message);
        return;
      }

      if (details.code === "invalid_operator") {
        setSelectedOperator("any");
      }

      if (details.code === "price_changed") {
        getSmsOffers({
          services: selectedService.code,
          countries: String(selectedCountry.id),
        })
          .then((map) => {
            if (!map || typeof map !== "object") return;
            setOffersMap((prev) => ({
              ...prev,
              [selectedService.code]: {
                ...(prev[selectedService.code] ?? {}),
                ...(map[selectedService.code] ?? {}),
              },
            }));
          })
          .catch(() => {
            // Non-blocking: error banner already informs user
          });
      }

      setPurchaseError(details.message);
      setPurchaseErrorCode(details.code || null);
      showToast.error("Purchase Failed", details.message);
    } finally {
      setIsPurchasing(false);
    }
  };

  return (
    <div
      className={cn("mx-auto w-full max-w-xl space-y-5", className)}
      data-testid="virtual-numbers-view"
    >
      {/* Clean App-Style Header (No top Activations button) */}
      <SubpageHeader
        title="Virtual Numbers"
        description="Pick a platform and country to get an instant SMS verification number."
        fallbackHref={ROUTES.SERVICES}
        backLabel="Back to Services"
      />

      {/* 503 Maintenance / Unavailable State */}
      {maintenanceMessage && (
        <Card
          className="border-warning-border bg-warning-surface rounded-[10px] border shadow-none"
          data-testid="sms-maintenance-card"
        >
          <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
            <div className="bg-warning/15 text-warning flex size-12 items-center justify-center rounded-[10px]">
              <Wrench
                className="size-6"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </div>
            <div className="max-w-md space-y-1">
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

      {/* Live Active Number & OTP Polling Console */}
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

      {/* Clean Single-Card App-Like Purchase Flow */}
      {!maintenanceMessage && !catalogError && !activeActivation && (
        <Card className="border-border bg-card rounded-[10px] border shadow-none">
          <CardContent className="space-y-5 p-5 sm:p-6">
            {isLoadingCatalog ? (
              <div className="space-y-4">
                <Skeleton className="h-11 w-full rounded-[10px]" />
                <Skeleton className="h-11 w-full rounded-[10px]" />
                <Skeleton className="h-11 w-full rounded-[10px]" />
              </div>
            ) : (
              <>
                {/* 1. Platform / Service Select with Search Inside */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="sms-service-select"
                    className="text-foreground block text-xs font-semibold"
                  >
                    Platform / Service
                  </label>
                  <SearchableSelect
                    id="sms-service-select"
                    placeholder="Select a platform (e.g. WhatsApp, Telegram)"
                    searchPlaceholder="Search platforms..."
                    emptyMessage="No matching platform found."
                    options={serviceOptions}
                    value={selectedServiceCode}
                    onValueChange={(code) => {
                      setSelectedServiceCode(code);
                      setSelectedCountryId(null);
                      setPurchaseError(null);
                      setPurchaseErrorCode(null);
                    }}
                    leadingIcon={
                      <MessageSquareText
                        className="size-4"
                        strokeWidth={NAV_ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    }
                  />
                </div>

                {/* 2. Country Select with Search Inside + Live Price & Stock */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="sms-country-select"
                    className="text-foreground block text-xs font-semibold"
                  >
                    Country
                  </label>
                  <SearchableSelect
                    id="sms-country-select"
                    placeholder={
                      selectedService
                        ? "Select a country"
                        : "Select a platform first"
                    }
                    searchPlaceholder="Search countries..."
                    emptyMessage="No matching country found."
                    disabled={!selectedService}
                    options={countryOptions}
                    value={selectedCountryId !== null ? String(selectedCountryId) : null}
                    onValueChange={(val) => {
                      const nextId = Number(val);
                      setSelectedCountryId(Number.isFinite(nextId) ? nextId : null);
                      setPurchaseError(null);
                      setPurchaseErrorCode(null);
                    }}
                    onSearchChange={setCountrySearchQuery}
                    leadingIcon={
                      <Globe
                        className="size-4"
                        strokeWidth={NAV_ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    }
                  />
                </div>

                {/* 3. Optional Operator Select */}
                {selectedService && selectedCountry && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="sms-operator-select"
                      className="text-foreground block text-xs font-semibold"
                    >
                      Operator <span className="text-muted-foreground font-normal">(Optional)</span>
                    </label>
                    <Select
                      value={selectedOperator}
                      onValueChange={setSelectedOperator}
                      disabled={isLoadingOperators}
                    >
                      <SelectTrigger
                        id="sms-operator-select"
                        className="bg-card h-11 w-full rounded-[10px] text-sm"
                      >
                        <SelectValue placeholder="Any Operator" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any Operator</SelectItem>
                        {(Array.isArray(operators) ? operators : [])
                          .filter((op) => op && (op.code || op.name) && op.code !== "any")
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

                {/* Compact Price & Wallet Summary */}
                <div className="border-border bg-muted/40 space-y-2 rounded-[10px] border p-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Available Stock</span>
                    <span className="text-foreground font-semibold">
                      {currentOffer
                        ? currentOffer.available_count.toLocaleString()
                        : "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-foreground font-semibold">Total to Pay</span>
                    <span
                      className="text-primary-text text-base font-bold"
                      data-testid="summary-price"
                    >
                      {currentOffer ? currentOffer.formatted_price : "₦0.00"}
                    </span>
                  </div>
                  {walletBalanceKobo !== null && (
                    <div className="border-border flex items-center justify-between border-t pt-2 text-[11px]">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Wallet className="size-3" aria-hidden="true" />
                        <span>Wallet Balance</span>
                      </span>
                      <span className="text-foreground font-medium">
                        {formatCurrency(walletBalanceKobo, "NGN")}
                      </span>
                    </div>
                  )}
                </div>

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

                {/* Purchase Error Alert */}
                {purchaseError && (
                  <div
                    role="alert"
                    data-testid="purchase-error-alert"
                    className="border-destructive/30 bg-destructive-surface text-destructive flex items-start gap-2 rounded-[10px] border p-3 text-xs leading-relaxed"
                  >
                    <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <div className="space-y-1">
                      <p>{purchaseError}</p>
                      {purchaseErrorCode === "insufficient_balance" && (
                        <Link
                          href={ROUTES.WALLET}
                          className="text-primary-text inline-block font-semibold underline underline-offset-2"
                        >
                          Fund Wallet &rarr;
                        </Link>
                      )}
                    </div>
                  </div>
                )}

                {/* Primary CTA */}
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

                {/* Subtle History Link at Bottom */}
                <div className="flex items-center justify-between pt-1 text-xs">
                  <span className="text-muted-foreground text-[11px]">
                    Auto-refunded if cancelled before SMS arrives
                  </span>
                  <Link
                    href={ROUTES.VIRTUAL_NUMBERS_HISTORY}
                    className="text-primary-text inline-flex items-center gap-1 font-semibold hover:underline underline-offset-4"
                  >
                    <span>Activation history</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
