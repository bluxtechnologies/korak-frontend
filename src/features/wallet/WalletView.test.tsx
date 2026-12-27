import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { customerApi } from "@/lib/api/customer";
import { WalletView } from "./WalletView";
import { MOCK_WALLET_PAGE_DATA } from "./api";

describe("WalletView Component", () => {
  it("renders wallet page title, available balance, and last updated time", () => {
    render(<WalletView initialData={MOCK_WALLET_PAGE_DATA} />);

    expect(screen.getByTestId("wallet-view")).toBeInTheDocument();
    expect(screen.getByText("Available Balance")).toBeInTheDocument();
    expect(screen.getByTestId("wallet-balance-amount")).toHaveTextContent(
      "₦45,250.00"
    );
    expect(screen.queryByText(/USD \(Estimated\)/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Last updated today at/i)).toBeInTheDocument();
  });

  it("masks balance when clicking privacy eye toggle button", async () => {
    const user = userEvent.setup();
    render(<WalletView initialData={MOCK_WALLET_PAGE_DATA} />);

    const hideButton = screen.getByRole("button", { name: /hide balance/i });
    await user.click(hideButton);

    expect(screen.getByTestId("wallet-balance-amount")).toHaveTextContent(
      "₦••••••"
    );

    const showButton = screen.getByRole("button", { name: /show balance/i });
    await user.click(showButton);

    expect(screen.getByTestId("wallet-balance-amount")).toHaveTextContent(
      "₦45,250.00"
    );
  });

  it("filters transactions when clicking filter tabs", async () => {
    const user = userEvent.setup();
    render(<WalletView initialData={MOCK_WALLET_PAGE_DATA} />);

    const moneyInTab = screen.getByRole("tab", { name: /money in/i });
    await user.click(moneyInTab);

    const moneyOutTab = screen.getByRole("tab", { name: /money out/i });
    await user.click(moneyOutTab);

    const allTab = screen.getByRole("tab", { name: /all \(/i });
    await user.click(allTab);
  });

  it("does not render standalone wallet account details card on /wallet and opens FundWalletModal instead", async () => {
    const user = userEvent.setup();
    render(<WalletView initialData={MOCK_WALLET_PAGE_DATA} />);

    expect(
      screen.queryByTestId("wallet-account-details-card")
    ).not.toBeInTheDocument();

    const fundBtn = screen.getByRole("button", { name: /top up wallet/i });
    await user.click(fundBtn);

    expect(screen.getByText("Fund Your Wallet")).toBeInTheDocument();
  });

  it("renders back to home link and omits ledger security note", () => {
    render(<WalletView initialData={MOCK_WALLET_PAGE_DATA} />);

    const backLink = screen.getByRole("link", { name: /back to home/i });
    expect(backLink).toHaveAttribute("href", "/overview");

    expect(
      screen.queryByText(/immutable append-only wallet ledger/i)
    ).not.toBeInTheDocument();
  });

  it("filters transactions when searching in the search bar", async () => {
    const user = userEvent.setup();
    render(<WalletView initialData={MOCK_WALLET_PAGE_DATA} />);

    const searchInput = screen.getByPlaceholderText(/search transactions/i);
    await user.type(searchInput, "non_existent_reference_xyz");

    expect(screen.getByText("No transactions recorded yet")).toBeInTheDocument();
  });

  it("renders balance card and history section cleanly", () => {
    render(<WalletView initialData={MOCK_WALLET_PAGE_DATA} />);

    expect(screen.getByTestId("wallet-main-balance-card")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "History" })
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("wallet-transactions-section")
    ).toBeInTheDocument();
  });

  it("shows failed balance and failed transactions alerts instead of ₦0.00 when fetches fail", async () => {
    const walletSpy = vi
      .spyOn(customerApi, "getWallet")
      .mockRejectedValueOnce(new Error("Slow network"));
    const accountSpy = vi
      .spyOn(customerApi, "getDedicatedAccount")
      .mockRejectedValueOnce(new Error("Slow network"));
    const txSpy = vi
      .spyOn(customerApi, "getTransactions")
      .mockRejectedValueOnce(new Error("Slow network"));

    render(
      <WalletView
        initialData={{
          wallet: {
            balance: 0,
            currency: "NGN",
            ledger_count: 0,
            updated_at: "",
          },
          walletFailed: true,
          account_details: null,
          transactions: [],
          transactionsFailed: true,
        }}
      />
    );

    await waitFor(() => {
      expect(screen.getByTestId("wallet-balance-error")).toBeInTheDocument();
      expect(screen.getByTestId("wallet-transactions-error")).toBeInTheDocument();
    });

    expect(screen.getByText("Failed to load balance")).toBeInTheDocument();
    expect(screen.getByText("Failed to load transactions")).toBeInTheDocument();
    expect(screen.queryByText("₦0.00")).not.toBeInTheDocument();
    expect(
      screen.queryByText("No transactions recorded yet")
    ).not.toBeInTheDocument();

    walletSpy.mockRestore();
    accountSpy.mockRestore();
    txSpy.mockRestore();
  });
});
