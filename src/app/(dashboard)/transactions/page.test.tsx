import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import TransactionsPage from "./page";

describe("TransactionsPage (F15.1)", () => {
  it("renders page header and transactions view", () => {
    render(<TransactionsPage />);

    expect(
      screen.getByRole("heading", { name: "Transactions" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Track your wallet activity, payments and financial history/i)
    ).toBeInTheDocument();
    expect(screen.getByTestId("transactions-view")).toBeInTheDocument();
  });
});
