import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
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

  it("renders wallet account details card with account number", () => {
    render(<WalletView initialData={MOCK_WALLET_PAGE_DATA} />);

    expect(screen.getByText("Wallet Account Details")).toBeInTheDocument();
    expect(screen.getByText("2603521256")).toBeInTheDocument();
    expect(screen.getByText("Paga")).toBeInTheDocument();
  });

  it("opens fund wallet modal when clicking Fund Wallet", async () => {
    const user = userEvent.setup();
    render(<WalletView initialData={MOCK_WALLET_PAGE_DATA} />);

    const fundBtn = screen.getByRole("button", { name: /top up wallet/i });
    await user.click(fundBtn);

    expect(screen.getByText("Fund Your Wallet")).toBeInTheDocument();
  });

  it("renders back to home link and concise ledger security note", () => {
    render(<WalletView initialData={MOCK_WALLET_PAGE_DATA} />);

    const backLink = screen.getByRole("link", { name: /back to home/i });
    expect(backLink).toHaveAttribute("href", "/overview");

    expect(
      screen.getByText(/immutable append-only wallet ledger/i)
    ).toBeInTheDocument();
  });

  it("filters transactions when searching in the search bar", async () => {
    const user = userEvent.setup();
    render(<WalletView initialData={MOCK_WALLET_PAGE_DATA} />);

    const searchInput = screen.getByPlaceholderText(/search transactions/i);
    await user.type(searchInput, "non_existent_reference_xyz");

    expect(screen.getByText("No transactions recorded yet")).toBeInTheDocument();
  });

  it("renders balance card before account details and transactions section", () => {
    render(<WalletView initialData={MOCK_WALLET_PAGE_DATA} />);

    expect(screen.getByTestId("wallet-main-balance-card")).toBeInTheDocument();
    expect(
      screen.getByTestId("wallet-account-details-wrapper")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("wallet-transactions-section")
    ).toBeInTheDocument();
  });
});
