import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RecentTransactionsCard } from "./RecentTransactionsCard";
import { MOCK_OVERVIEW_DATA } from "./api";

describe("RecentTransactionsCard (F12.3)", () => {
  it("renders transaction ledger records with formatted credit and debit amounts", () => {
    render(
      <RecentTransactionsCard
        transactions={MOCK_OVERVIEW_DATA.recent_transactions}
      />
    );

    expect(screen.getByText("Recent Activity")).toBeInTheDocument();
    expect(screen.getByText("TXN-2026-0199")).toBeInTheDocument();
    expect(
      screen.getAllByText("Wallet Funding via Card (Paystack)")[0]
    ).toBeInTheDocument();
    expect(screen.getAllByText("+₦50,000.00")[0]).toBeInTheDocument();

    expect(screen.getByText("TXN-2026-0198")).toBeInTheDocument();
    expect(screen.getAllByText("-₦1,500.00")[0]).toBeInTheDocument();
  });

  it("renders empty state when transaction list is empty", () => {
    render(<RecentTransactionsCard transactions={[]} />);

    expect(screen.getByText("No transactions yet")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Your append-only ledger will record all wallet funding deposits, service debits, and automatic refunds."
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /fund wallet/i })
    ).toBeInTheDocument();
  });

  it("renders 'Failed to load transactions' instead of empty state when isError is true", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <RecentTransactionsCard
        transactions={[]}
        isError={true}
        onRetry={onRetry}
      />
    );

    expect(screen.getByTestId("recent-transactions-error")).toBeInTheDocument();
    expect(screen.getByText("Failed to load transactions")).toBeInTheDocument();
    expect(screen.queryByText("No transactions yet")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /retry/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
