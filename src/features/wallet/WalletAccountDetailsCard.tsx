"use client";

import * as React from "react";
import { CreditCard, Copy, Check, Info, Loader2, Landmark, Building2 } from "lucide-react";
import { showToast } from "@/components/ui/sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { getSafeErrorMessage } from "@/lib/api/errors";
import { customerApi } from "@/lib/api/customer";
import type { DedicatedVirtualAccount } from "@/lib/api/types";
import type { VirtualAccountDetails } from "./api";

export interface WalletAccountDetailsCardProps {
  accountDetails?: VirtualAccountDetails | DedicatedVirtualAccount | null;
  hasAccount?: boolean;
  requiresPhone?: boolean;
  onGenerateSuccess?: (account: DedicatedVirtualAccount) => void;
  className?: string;
  id?: string;
}

/**
 * WalletAccountDetailsCard (Doc 25 §8.3 & Doc 14).
 * Supports both:
 * 1. Active State: Displays dedicated virtual account number (Wema/Providus/Paga)
 *    with 1-click copy, account name, and bank name.
 * 2. Unassigned State: Renders "Instant Bank Transfer Deposit" banner with
 *    "Generate Account Details" CTA and phone input if required.
 */
export function WalletAccountDetailsCard({
  accountDetails: initialAccountDetails,
  hasAccount: initialHasAccount,
  requiresPhone = false,
  onGenerateSuccess,
  className,
  id,
}: WalletAccountDetailsCardProps) {
  const [generatedAccount, setGeneratedAccount] =
    React.useState<VirtualAccountDetails | DedicatedVirtualAccount | null>(null);
  const [explicitHasAccount, setExplicitHasAccount] =
    React.useState<boolean | null>(null);

  const validInitialAccount =
    initialAccountDetails && initialAccountDetails.account_number?.trim()
      ? initialAccountDetails
      : null;

  // Client-side self-healing check if no account details provided yet
  React.useEffect(() => {
    let ignore = false;
    if (
      !validInitialAccount &&
      !generatedAccount &&
      typeof customerApi?.getDedicatedAccount === "function"
    ) {
      customerApi
        .getDedicatedAccount()
        .then((res) => {
          if (!ignore && res?.account && res.account.account_number?.trim()) {
            setGeneratedAccount(res.account);
            setExplicitHasAccount(true);
            onGenerateSuccess?.(res.account);
          }
        })
        .catch(() => {});
    }
    return () => {
      ignore = true;
    };
  }, [validInitialAccount, generatedAccount, onGenerateSuccess]);

  const account = generatedAccount ?? validInitialAccount;
  const hasAccount =
    Boolean(validInitialAccount) ||
    (explicitHasAccount ??
      (initialHasAccount ?? Boolean(account?.account_number?.trim())));

  const [hasCopied, setHasCopied] = React.useState(false);
  const [phone, setPhone] = React.useState("");
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [phoneError, setPhoneError] = React.useState<string | null>(null);

  const hasActiveAccount = Boolean(account && hasAccount);

  const handleCopy = async () => {
    if (!account) return;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(account.account_number);
        setHasCopied(true);
        showToast.success(
          "Account Number Copied",
          "Dedicated virtual account number copied to clipboard."
        );
        setTimeout(() => setHasCopied(false), 2000);
      }
    } catch {
      showToast.error(
        "Copy Failed",
        "Please manually highlight and copy the account number."
      );
    }
  };

  const handleGenerate = async () => {
    if (requiresPhone && !phone.trim()) {
      setPhoneError("Please enter your Nigerian phone number to generate an account.");
      return;
    }
    setPhoneError(null);
    setIsGenerating(true);

    try {
      const res = await customerApi.generateDedicatedAccount(
        phone.trim() ? { phone: phone.trim() } : undefined
      );
      setGeneratedAccount(res.account);
      setExplicitHasAccount(true);
      onGenerateSuccess?.(res.account);
      showToast.success(
        "Dedicated Account Generated",
        `Your ${res.account.bank_name} account number is ready for instant deposits.`
      );
    } catch (err: unknown) {
      const msg = getSafeErrorMessage(
        err,
        "Unable to generate dedicated account. Please try again."
      );
      showToast.error("Generation Failed", msg);
    } finally {
      setIsGenerating(false);
    }
  };

  // State A: Active Dedicated Account
  if (hasActiveAccount && account) {
    return (
      <Card
        id={id}
        className={cn(
          "rounded-2xl border border-border bg-card p-5 shadow-xs transition-colors flex flex-col justify-between",
          className
        )}
        data-testid="wallet-account-details-card"
      >
        <div>
          {/* Header */}
          <div className="flex items-center gap-2.5 pb-3.5 border-b border-border/60">
            <div className="flex size-8 items-center justify-center rounded-lg bg-butter text-charcoal dark:bg-primary/15 dark:text-primary">
              <CreditCard className="size-4" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
            </div>
            <h3 className="text-sm font-bold text-foreground">
              Wallet Account Details
            </h3>
          </div>

          <div className="space-y-3.5 pt-3.5 text-xs">
            {/* Account Name */}
            <div>
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                Account Name
              </span>
              <p className="mt-0.5 text-xs font-semibold text-foreground sm:text-sm">
                {account.account_name}
              </p>
            </div>

            {/* Account Number with Copy Button */}
            <div>
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                Account Number
              </span>
              <div className="mt-0.5 flex items-center justify-between gap-2">
                <span
                  className="font-mono text-base font-bold tracking-wider text-foreground"
                  data-testid="account-number-text"
                >
                  {account.account_number}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label="Copy account number"
                  className="border-border bg-muted/60 hover:bg-muted inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border px-2 text-xs font-semibold text-foreground transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {hasCopied ? (
                    <>
                      <Check className="size-3.5 text-success" />
                      <span className="text-success">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" strokeWidth={NAV_ICON_STROKE_WIDTH} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Bank */}
            <div>
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                Bank
              </span>
              <p className="mt-0.5 text-xs font-semibold text-foreground sm:text-sm">
                {account.bank_name}
              </p>
            </div>
          </div>
        </div>

        {/* Informational Callout */}
        <p className="mt-4 flex items-center gap-1.5 border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
          <Info
            className="size-3.5 shrink-0 text-primary-text"
            strokeWidth={NAV_ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
          <span>Transfer to this account to fund your wallet automatically.</span>
        </p>
      </Card>
    );
  }

  // State B: No Dedicated Account Yet — Provisioning CTA (Doc 25 §8.3.A)
  return (
    <Card
      id={id}
      className={cn(
        "rounded-2xl border border-border bg-card p-5 shadow-xs transition-colors",
        className
      )}
      data-testid="wallet-account-details-card"
    >
      <div className="flex items-center gap-2.5 pb-3 border-b border-border/60">
        <div className="flex size-8 items-center justify-center rounded-lg bg-butter text-charcoal dark:bg-primary/15 dark:text-primary">
          <Building2 className="size-4" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
        </div>
        <h3 className="text-sm font-bold text-foreground">
          Instant Bank Transfer Deposit
        </h3>
      </div>

      <div className="pt-3 space-y-3.5 text-xs">
        <p className="text-muted-foreground leading-relaxed text-[11px]">
          Get a personal dedicated account number (Wema Bank / Providus Bank) to fund your Korak wallet directly from any commercial bank app or USSD.
        </p>

        {requiresPhone && (
          <div className="space-y-1">
            <label htmlFor="va-phone" className="block text-[11px] font-semibold text-foreground">
              Phone Number
            </label>
            <Input
              id="va-phone"
              type="tel"
              placeholder="08012345678"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (phoneError) setPhoneError(null);
              }}
              className="h-9 rounded-[8px] text-xs font-mono"
            />
            {phoneError && (
              <p className="text-[10px] text-destructive">{phoneError}</p>
            )}
          </div>
        )}

        <Button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerating}
          className="w-full h-9 rounded-[8px] text-xs font-semibold gap-1.5"
        >
          {isGenerating ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              <span>Generating Account...</span>
            </>
          ) : (
            <>
              <Landmark className="size-3.5" strokeWidth={NAV_ICON_STROKE_WIDTH} />
              <span>Generate Account Details</span>
            </>
          )}
        </Button>
      </div>
    </Card>
  );
}
