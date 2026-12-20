"use client";

import * as React from "react";
import {
  Copy,
  Check,
  Building2,
  AlertCircle,
  Landmark,
  Loader2,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Info,
  CheckCircle2,
} from "lucide-react";
import { showToast } from "@/components/ui/sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { customerApi } from "@/lib/api/customer";
import { getSafeErrorMessage } from "@/lib/api/errors";
import { isMockModeEnabled } from "@/lib/api/mock-mode";
import type { DedicatedVirtualAccount } from "@/lib/api/types";
import {
  type VirtualAccountDetails,
  type FeeTier,
  type DepositFeeContext,
  type DepositBreakdown,
  type DepositInitiateResponse,
  DEFAULT_FEE_TIERS,
  DEFAULT_FEE_CONTEXT,
  PRESET_DEPOSIT_AMOUNTS,
  calculateDepositBreakdown,
  formatNaira,
} from "./api";

export interface FundWalletModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accountDetails?: VirtualAccountDetails | null;
  onAccountGenerated?: (account: DedicatedVirtualAccount) => void;
  onTransferCompleted?: () => void;
}

export function FundWalletModal({
  open,
  onOpenChange,
  accountDetails,
  onAccountGenerated,
  onTransferCompleted,
}: FundWalletModalProps) {
  // Step state: 1 = Enter Deposit Amount & Fee Calculation, 2 = Dedicated Bank Transfer Details
  const [step, setStep] = React.useState<1 | 2>(1);

  // Active account state
  const [generatedAccount, setGeneratedAccount] =
    React.useState<VirtualAccountDetails | null>(null);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [phone, setPhone] = React.useState("");

  // Fee schedule & context from backend API with fallback defaults
  const [tiers, setTiers] = React.useState<FeeTier[]>(DEFAULT_FEE_TIERS);
  const [feeContext, setFeeContext] =
    React.useState<DepositFeeContext>(DEFAULT_FEE_CONTEXT);
  const [isFeeScheduleOpen, setIsFeeScheduleOpen] = React.useState(false);

  // Deposit input & calculation state
  const [amountInput, setAmountInput] = React.useState("1000");
  const [breakdown, setBreakdown] = React.useState<DepositBreakdown>(() =>
    calculateDepositBreakdown(1000, DEFAULT_FEE_TIERS)
  );
  const [isCalculating, setIsCalculating] = React.useState(false);
  const [isInitiating, setIsInitiating] = React.useState(false);
  const [initiateData, setInitiateData] =
    React.useState<DepositInitiateResponse | null>(null);

  // Copy feedback state
  const [copiedAccount, setCopiedAccount] = React.useState(false);
  const [copiedAmount, setCopiedAmount] = React.useState(false);

  // Determine active dedicated virtual account (prop with valid number wins over local generation)
  const validPropAccount =
    accountDetails?.account_number && accountDetails.account_number.trim() !== ""
      ? accountDetails
      : null;
  const activeAccount = validPropAccount || generatedAccount;

  const handleDialogOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        setStep(1);
        setCopiedAccount(false);
        setCopiedAmount(false);
      }
      onOpenChange(nextOpen);
    },
    [onOpenChange]
  );

  // Fetch active fee tiers and account context when modal opens
  React.useEffect(() => {
    if (!open) {
      return;
    }

    let ignore = false;
    customerApi
      .getDepositTiers()
      .then((res) => {
        if (ignore || !res) return;
        if (res.tiers && res.tiers.length > 0) {
          setTiers(res.tiers);
        }
        if (res.fee_context) {
          setFeeContext(res.fee_context);
        }
        if (res.dedicated_account && res.dedicated_account.account_number?.trim()) {
          setGeneratedAccount((prev) =>
            prev ?? {
              account_name: res.dedicated_account!.account_name,
              account_number: res.dedicated_account!.account_number,
              bank_name: res.dedicated_account!.bank_name,
              currency: "NGN",
              assigned_at: new Date().toISOString(),
            }
          );
        }
      })
      .catch(() => {
        // Fallback defaults are already initialized in state
      });

    return () => {
      ignore = true;
    };
  }, [open]);

  // Handle amount change with immediate local breakdown + 300ms debounced API calculation
  const handleAmountChange = (rawVal: string) => {
    const cleaned = rawVal.replace(/[^0-9.]/g, "");
    setAmountInput(cleaned);

    const numericVal = parseFloat(cleaned);
    const validAmount = isNaN(numericVal) ? 0 : numericVal;

    // Instant local calculation for zero lag
    const local = calculateDepositBreakdown(validAmount, tiers);
    setBreakdown(local);
  };

  // Debounced API calculation sync
  React.useEffect(() => {
    const numericVal = parseFloat(amountInput);
    if (isNaN(numericVal) || numericVal <= 0) {
      return;
    }

    const timer = setTimeout(() => {
      setIsCalculating(true);
      customerApi
        .calculateDepositFee({ amount_ngn: numericVal })
        .then((res) => {
          if (res && res.total_payable_ngn) {
            setBreakdown(res);
          }
        })
        .catch(() => {
          // Keep local calculation fallback seamlessly
        })
        .finally(() => {
          setIsCalculating(false);
        });
    }, 300);

    return () => clearTimeout(timer);
  }, [amountInput, tiers]);

  // Select a preset chip amount
  const handleSelectPreset = (amount: number) => {
    setAmountInput(String(amount));
    const local = calculateDepositBreakdown(amount, tiers);
    setBreakdown(local);
  };

  // Proceed from Step 1 to Step 2: calls /api/v1/wallet/deposit/initiate with fallback
  const handleProceedToTransfer = async () => {
    const numericVal = parseFloat(amountInput);
    if (isNaN(numericVal) || numericVal <= 0) {
      showToast.error("Invalid Amount", "Please enter a valid deposit amount.");
      return;
    }

    setIsInitiating(true);
    try {
      const res = await customerApi.initiateDeposit({ amount_ngn: numericVal });
      setInitiateData(res);
      setStep(2);
    } catch (err: unknown) {
      if (isMockModeEnabled() && activeAccount) {
        const fallback: DepositInitiateResponse = {
          reference: `KORAK-DEP-${Date.now().toString(36).toUpperCase()}`,
          status: "pending",
          breakdown,
          virtual_account: {
            bank_name: activeAccount.bank_name,
            account_number: activeAccount.account_number,
            account_name: activeAccount.account_name,
          },
          instructions: {
            headline: `Transfer ${breakdown.total_payable_formatted} to your dedicated account`,
            steps: [
              "Open your bank app or internet banking.",
              `Send ${breakdown.total_payable_formatted} to ${activeAccount.bank_name} - ${activeAccount.account_number}.`,
              `Your wallet balance will be credited with ${breakdown.requested_amount_formatted} instantly once confirmed.`,
            ],
          },
        };
        setInitiateData(fallback);
        setStep(2);
      } else {
        showToast.error(
          "Deposit Unavailable",
          getSafeErrorMessage(
            err,
            "Unable to initiate deposit right now. Please try again."
          )
        );
      }
    } finally {
      setIsInitiating(false);
    }
  };

  // Copy account number
  const handleCopyAccount = async () => {
    const accNum =
      initiateData?.virtual_account.account_number || activeAccount?.account_number;
    if (!accNum) return;

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(accNum);
        setCopiedAccount(true);
        showToast.success(
          "Account Number Copied",
          "Paste this into your banking app to fund your wallet via bank transfer."
        );
        setTimeout(() => setCopiedAccount(false), 2000);
      }
    } catch {
      showToast.error(
        "Copy Failed",
        "Please manually highlight and copy the account number."
      );
    }
  };

  // Copy exact total payable amount
  const handleCopyAmount = async () => {
    const rawTotal = (breakdown.total_payable_ngn ?? 0).toFixed(2);
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(rawTotal);
        setCopiedAmount(true);
        showToast.success(
          "Amount Copied",
          `${breakdown.total_payable_formatted} copied to clipboard.`
        );
        setTimeout(() => setCopiedAmount(false), 2000);
      }
    } catch {
      showToast.error("Copy Failed", "Please manually copy the amount.");
    }
  };

  // Generate dedicated account if unassigned
  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const res = await customerApi.generateDedicatedAccount(
        phone.trim() ? { phone: phone.trim() } : undefined
      );
      const newAcc: VirtualAccountDetails = {
        account_name: res.account.account_name,
        account_number: res.account.account_number,
        bank_name: res.account.bank_name,
        currency: "NGN",
        assigned_at: res.account.created_at,
      };
      setGeneratedAccount(newAcc);
      onAccountGenerated?.(res.account);
      showToast.success(
        "Dedicated Account Generated",
        `Your ${res.account.bank_name} account number is ready for instant deposits.`
      );
      setStep(1);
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

  // Complete transfer button in Step 2
  const handleTransferComplete = () => {
    handleDialogOpenChange(false);
    onTransferCompleted?.();
    showToast.success(
      "Deposit Recorded",
      "Your wallet balance will update automatically within seconds upon transfer confirmation."
    );
  };

  const parsedAmount = parseFloat(amountInput);
  const isValidAmount = !isNaN(parsedAmount) && parsedAmount > 0;

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      <DialogContent className="border-border bg-card max-h-[90vh] max-w-md overflow-y-auto rounded-2xl border p-5 shadow-floating sm:max-w-md sm:p-6">
        {/* UNASSIGNED ACCOUNT STATE: Prompt generation */}
        {!activeAccount ? (
          <>
            <DialogHeader className="space-y-2 text-left">
              <div className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary flex size-10 items-center justify-center rounded-xl">
                <Landmark className="size-5" strokeWidth={NAV_ICON_STROKE_WIDTH} />
              </div>
              <DialogTitle className="text-foreground text-lg font-bold tracking-tight">
                Fund Your Wallet
              </DialogTitle>
              <DialogDescription className="text-muted-foreground text-xs leading-relaxed">
                Generate your dedicated virtual account to fund your wallet directly from any bank app or USSD.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-4 space-y-4">
              <div className="border-border bg-muted/40 space-y-1.5 rounded-xl border p-4">
                <h4 className="text-foreground text-sm font-semibold">
                  No Dedicated Account Details Yet
                </h4>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  Create your personal virtual bank account (Wema, Providus, or Paga) for instant automated wallet funding.
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="fund-phone-input"
                  className="text-foreground block text-xs font-semibold"
                >
                  Phone Number (Optional)
                </label>
                <Input
                  id="fund-phone-input"
                  type="tel"
                  placeholder="08012345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-11 rounded-lg font-mono text-sm"
                />
              </div>

              <Button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerate}
                className="h-11 w-full gap-2 rounded-lg text-xs font-semibold sm:text-sm"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Generating Account...</span>
                  </>
                ) : (
                  <>
                    <Landmark className="size-4" strokeWidth={NAV_ICON_STROKE_WIDTH} />
                    <span>Generate Account Details</span>
                  </>
                )}
              </Button>
            </div>
          </>
        ) : step === 1 ? (
          /* =========================================================================
             STEP 1: ENTER DEPOSIT AMOUNT & REAL-TIME BREAKDOWN
             ========================================================================= */
          <>
            <DialogHeader className="space-y-1.5 text-left">
              <div className="flex items-center justify-between gap-2">
                <div className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary flex size-9 items-center justify-center rounded-xl">
                  <Building2 className="size-4.5" strokeWidth={NAV_ICON_STROKE_WIDTH} />
                </div>
                <span className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                  Step 1 of 2: Amount & Fees
                </span>
              </div>
              <DialogTitle className="text-foreground pt-1 text-lg font-bold tracking-tight">
                Fund Your Wallet
              </DialogTitle>
              <DialogDescription className="text-muted-foreground text-xs">
                Enter the amount you want credited to your wallet.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-4 space-y-4">
              {/* 1. Deposit Amount Input */}
              <div className="space-y-2">
                <label
                  htmlFor="deposit-amount-input"
                  className="text-foreground block text-xs font-semibold"
                >
                  Deposit Amount (NGN)
                </label>
                <div className="relative">
                  <span className="text-muted-foreground absolute top-1/2 left-3.5 -translate-y-1/2 font-mono text-base font-bold">
                    ₦
                  </span>
                  <Input
                    id="deposit-amount-input"
                    type="text"
                    inputMode="decimal"
                    placeholder="1,000.00"
                    value={amountInput}
                    onChange={(e) => handleAmountChange(e.target.value)}
                    className="h-12 rounded-lg pl-8 font-mono text-lg font-bold tabular-nums"
                  />
                  {isCalculating && (
                    <div className="text-muted-foreground absolute top-1/2 right-3.5 -translate-y-1/2">
                      <Loader2 className="size-4 animate-spin" />
                    </div>
                  )}
                </div>

                {/* Preset Amount Chips */}
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {PRESET_DEPOSIT_AMOUNTS.map((preset) => {
                    const isSelected = parsedAmount === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handleSelectPreset(preset)}
                        className={cn(
                          "cursor-pointer rounded-lg px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors",
                          isSelected
                            ? "bg-charcoal text-white dark:bg-primary dark:text-primary-foreground"
                            : "border-border bg-muted/40 text-foreground hover:bg-muted border"
                        )}
                      >
                        {formatNaira(preset)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Real-Time Breakdown Surface */}
              <div
                className="border-border bg-muted/40 space-y-2.5 rounded-xl border p-4"
                data-testid="deposit-breakdown-card"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Wallet Credit</span>
                  <span className="text-foreground font-mono font-semibold tabular-nums">
                    {breakdown.requested_amount_formatted}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="text-muted-foreground">Processing Fee</span>
                    <span className="bg-muted text-muted-foreground rounded px-1.5 py-0.5 text-[10px] font-medium">
                      {breakdown.tier_name}
                    </span>
                  </div>
                  <span className="text-foreground font-mono font-semibold tabular-nums">
                    + {breakdown.fee_formatted}
                  </span>
                </div>

                <div className="border-border/70 flex items-center justify-between border-t pt-2.5">
                  <span className="text-foreground text-xs font-bold">
                    Total Payable
                  </span>
                  <span className="text-foreground font-mono text-base font-bold tabular-nums">
                    {breakdown.total_payable_formatted}
                  </span>
                </div>
              </div>

              {/* 3. Fee Schedule Accordion */}
              <div className="border-border rounded-xl border">
                <button
                  type="button"
                  onClick={() => setIsFeeScheduleOpen((prev) => !prev)}
                  className="hover:bg-muted/40 flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition-colors"
                >
                  <span className="text-foreground flex items-center gap-2 text-xs font-semibold">
                    <Info
                      className="text-primary-text size-3.5 shrink-0"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                    />
                    {feeContext.title || "Deposit Processing Fees"}
                  </span>
                  <span className="text-muted-foreground flex items-center gap-1 text-[11px] font-semibold">
                    <span>{isFeeScheduleOpen ? "Hide Schedule" : "View Tiers"}</span>
                    {isFeeScheduleOpen ? (
                      <ChevronUp className="size-3.5" />
                    ) : (
                      <ChevronDown className="size-3.5" />
                    )}
                  </span>
                </button>

                {isFeeScheduleOpen && (
                  <div className="border-border space-y-2.5 border-t p-3 text-xs">
                    <div className="grid grid-cols-2 gap-1.5">
                      {tiers.map((tier) => {
                        const isCurrentTier =
                          breakdown.tier_name === tier.name && isValidAmount;
                        return (
                          <div
                            key={tier.id}
                            className={cn(
                              "rounded-lg border p-2 transition-colors",
                              isCurrentTier
                                ? "border-primary bg-butter/40 text-foreground dark:bg-primary/15"
                                : "border-border/60 bg-muted/30 text-muted-foreground"
                            )}
                          >
                            <p className="truncate text-[11px] font-semibold">
                              {tier.name}
                            </p>
                            <div className="mt-1 flex items-center justify-between font-mono text-[10px]">
                              <span>Fee</span>
                              <span className="font-bold">{tier.fee_formatted}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <p className="text-muted-foreground text-[11px] leading-relaxed">
                      {feeContext.notice ||
                        "Processing fees are charged per transaction tier. When using this form, the fee is added to your transfer total so your wallet receives the full requested amount."}
                    </p>
                  </div>
                )}
              </div>

              {/* 4. Proceed Button */}
              <Button
                type="button"
                disabled={!isValidAmount || isInitiating}
                onClick={handleProceedToTransfer}
                className="h-11 w-full rounded-lg text-xs font-semibold sm:text-sm"
              >
                {isInitiating ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    <span>Preparing Transfer Details...</span>
                  </>
                ) : (
                  <span>Proceed to Transfer</span>
                )}
              </Button>
            </div>
          </>
        ) : (
          /* =========================================================================
             STEP 2: DISPLAY DEDICATED VIRTUAL ACCOUNT DETAILS
             ========================================================================= */
          <>
            <DialogHeader className="space-y-1.5 text-left">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-muted-foreground hover:text-foreground inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold transition-colors"
                >
                  <ArrowLeft className="size-3.5" strokeWidth={NAV_ICON_STROKE_WIDTH} />
                  <span>Back to Amount</span>
                </button>
                <span className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                  Step 2 of 2: Bank Transfer
                </span>
              </div>
              <DialogTitle className="text-foreground pt-1 text-lg font-bold tracking-tight">
                Complete Your Transfer
              </DialogTitle>
              <DialogDescription className="text-muted-foreground text-xs">
                Send the exact total below to credit your wallet automatically.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-4 space-y-4">
              {/* 1. Total Amount to Pay Highlight */}
              <div className="border-primary/25 bg-butter/40 dark:bg-primary/10 space-y-1 rounded-xl border p-4 text-center">
                <span className="text-muted-foreground text-[10px] font-semibold tracking-wider uppercase">
                  Total Amount to Pay
                </span>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-foreground font-mono text-2xl font-bold tabular-nums">
                    {breakdown.total_payable_formatted}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleCopyAmount}
                    aria-label="Copy total payable amount"
                    className="size-8 rounded-lg"
                  >
                    {copiedAmount ? (
                      <Check className="text-success size-3.5" />
                    ) : (
                      <Copy className="size-3.5" strokeWidth={NAV_ICON_STROKE_WIDTH} />
                    )}
                  </Button>
                </div>
                <p className="text-muted-foreground text-[11px]">
                  Wallet receives{" "}
                  <strong className="text-foreground font-mono">
                    {breakdown.requested_amount_formatted}
                  </strong>
                </p>
              </div>

              {/* 2. Dedicated Account Details */}
              <div className="border-border bg-muted/40 divide-border/60 divide-y rounded-xl border px-4">
                <div className="flex items-center justify-between py-3 text-xs">
                  <span className="text-muted-foreground">Bank Name</span>
                  <span className="text-foreground font-semibold">
                    {initiateData?.virtual_account.bank_name || activeAccount.bank_name}
                  </span>
                </div>

                <div className="flex items-center justify-between py-3 text-xs">
                  <span className="text-muted-foreground">Account Number</span>
                  <div className="flex items-center gap-2">
                    <span className="text-foreground font-mono text-sm font-bold">
                      {initiateData?.virtual_account.account_number ||
                        activeAccount.account_number}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={handleCopyAccount}
                      aria-label="Copy account number"
                      className="size-7 rounded-md"
                    >
                      {copiedAccount ? (
                        <Check className="text-success size-3.5" />
                      ) : (
                        <Copy className="size-3.5" strokeWidth={NAV_ICON_STROKE_WIDTH} />
                      )}
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 py-3 text-xs">
                  <span className="text-muted-foreground shrink-0">Account Name</span>
                  <span className="text-foreground text-right font-mono font-semibold">
                    {initiateData?.virtual_account.account_name ||
                      activeAccount.account_name}
                  </span>
                </div>
              </div>

              {/* 3. Transfer Instructions */}
              <div className="space-y-1.5 px-1">
                <h5 className="text-foreground flex items-center gap-1.5 text-xs font-semibold">
                  <CheckCircle2 className="text-success size-3.5" />
                  <span>Transfer Instructions</span>
                </h5>
                <ol className="text-muted-foreground list-inside list-decimal space-y-1 text-xs leading-relaxed">
                  {initiateData?.instructions.steps &&
                  initiateData.instructions.steps.length > 0 ? (
                    initiateData.instructions.steps.map((st, i) => (
                      <li key={i}>{st}</li>
                    ))
                  ) : (
                    <>
                      <li>Open your bank app or internet banking.</li>
                      <li>
                        Send {breakdown.total_payable_formatted} to{" "}
                        {activeAccount.bank_name} - {activeAccount.account_number}.
                      </li>
                      <li>
                        Your wallet will be credited with{" "}
                        {breakdown.requested_amount_formatted} automatically.
                      </li>
                    </>
                  )}
                </ol>
              </div>

              {/* 4. Compact Safety Notice */}
              <p className="text-warning flex items-start gap-2 px-1 text-[11px] leading-relaxed">
                <AlertCircle className="mt-0.5 size-3.5 shrink-0" strokeWidth={NAV_ICON_STROKE_WIDTH} />
                <span>
                  Transfer only from accounts bearing your verified name. Minimum deposit is ₦100.00.
                </span>
              </p>

              {/* 5. Action Buttons */}
              <div className="space-y-2 pt-1">
                <Button
                  type="button"
                  onClick={handleTransferComplete}
                  className="h-11 w-full rounded-lg text-xs font-semibold sm:text-sm"
                >
                  I Have Completed Transfer
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setStep(1)}
                  className="text-muted-foreground hover:text-foreground h-9 w-full rounded-lg text-xs"
                >
                  Change Deposit Amount
                </Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}