import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import TransactionDetailPage from "./page";
import * as txApi from "@/features/transactions/api";

vi.mock("@/components/ui/sonner", () => ({
  showToast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

describe("TransactionDetailPage (F15.2)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    txApi.clearTransactionCache();
  });

  it("renders dedicated transaction detail page via client lookup without SSR 404", async () => {
    vi.spyOn(txApi, "getTransactionById").mockResolvedValueOnce(
      txApi.MOCK_TRANSACTION_RECORDS[0]
    );

    const pageComponent = await TransactionDetailPage({
      params: Promise.resolve({ id: "txn_01" }),
    });

    render(pageComponent);

    expect(
      screen.getByRole("heading", { name: /transaction details/i })
    ).toBeInTheDocument();
    expect(
      await screen.findByText("TXN-20261114-0012")
    ).toBeInTheDocument();
    expect(screen.getByText("-₦1,500.00")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /back to transactions/i })
    ).toHaveAttribute("href", "/transactions");
  });
});
