import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiClientError } from "@/lib/api/client";
import { DisposableEmailsView } from "./DisposableEmailsView";
import * as emailsApi from "./api";

vi.mock("./api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./api")>();
  return {
    ...actual,
    getEmailDomains: vi.fn(),
    purchaseEmailActivation: vi.fn(),
    purchaseEmailBatch: vi.fn(),
    getEmailActivation: vi.fn(),
    reorderEmailActivation: vi.fn(),
    cancelEmailActivation: vi.fn(),
  };
});

describe("DisposableEmailsView", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists domains, disables out-of-stock domains, and purchases a single email", async () => {
    const user = userEvent.setup();
    vi.mocked(emailsApi.getEmailDomains).mockResolvedValueOnce([
      {
        name: "gmail.com",
        count: 420,
        price_kobo: 15000,
        price_ngn: 150,
        currency: "NGN",
      },
      {
        name: "yahoo.com",
        count: 0,
        price_kobo: 10000,
        price_ngn: 100,
        currency: "NGN",
      },
    ]);
    vi.mocked(emailsApi.purchaseEmailActivation).mockResolvedValueOnce({
      id: "01JMD1",
      reference: "EML-A1B2C3D4E5",
      batch_reference: null,
      site: "telegram.com",
      domain: "gmail.com",
      email_address: "temp.user91@gmail.com",
      verification_code: null,
      email_message: null,
      amount_kobo: 15000,
      amount_ngn: "150.00",
      currency: "NGN",
      status: "waiting_email",
      status_label: "Waiting Email",
      is_open: true,
      received_at: null,
      cancelled_at: null,
      completed_at: null,
      refunded_at: null,
      created_at: "2026-12-23T18:00:00+00:00",
    });

    render(<DisposableEmailsView />);

    await waitFor(() => {
      expect(screen.getByText("@gmail.com")).toBeInTheDocument();
    });

    // Open searchable domain select to verify out-of-stock domain is disabled
    await user.click(screen.getByText("@gmail.com"));
    const outOfStockOption = screen.getByRole("option", { name: /@yahoo\.com/i });
    expect(outOfStockOption).toBeDisabled();
    await user.click(screen.getByRole("option", { name: /@gmail\.com/i }));

    await user.click(screen.getByRole("button", { name: /Get Email/i }));

    await waitFor(() => {
      expect(screen.getByTestId("active-email-terminal")).toBeInTheDocument();
      expect(screen.getByTestId("allocated-email-address")).toHaveTextContent(
        "temp.user91@gmail.com"
      );
    });
  });

  it("supports batch purchase when quantity > 1", async () => {
    const user = userEvent.setup();
    vi.mocked(emailsApi.getEmailDomains).mockResolvedValueOnce([
      {
        name: "outlook.com",
        count: 185,
        price_kobo: 12000,
        price_ngn: 120,
        currency: "NGN",
      },
    ]);
    vi.mocked(emailsApi.purchaseEmailBatch).mockResolvedValueOnce({
      batch_reference: "EMLB-9X8Y7Z6W",
      count: 2,
      activations: [
        {
          id: "1",
          reference: "EML-1",
          batch_reference: "EMLB-9X8Y7Z6W",
          site: "telegram.com",
          domain: "outlook.com",
          email_address: "u1@outlook.com",
          verification_code: null,
          email_message: null,
          amount_kobo: 12000,
          amount_ngn: "120.00",
          currency: "NGN",
          status: "waiting_email",
          status_label: "Waiting Email",
          is_open: true,
          received_at: null,
          cancelled_at: null,
          completed_at: null,
          refunded_at: null,
          created_at: "2026-12-23T18:00:00+00:00",
        },
        {
          id: "2",
          reference: "EML-2",
          batch_reference: "EMLB-9X8Y7Z6W",
          site: "telegram.com",
          domain: "outlook.com",
          email_address: "u2@outlook.com",
          verification_code: null,
          email_message: null,
          amount_kobo: 12000,
          amount_ngn: "120.00",
          currency: "NGN",
          status: "waiting_email",
          status_label: "Waiting Email",
          is_open: true,
          received_at: null,
          cancelled_at: null,
          completed_at: null,
          refunded_at: null,
          created_at: "2026-12-23T18:00:00+00:00",
        },
      ],
    });

    render(<DisposableEmailsView />);

    await waitFor(() => {
      expect(screen.getByText("@outlook.com")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "Increase quantity" }));
    expect(screen.getByTestId("email-quantity-value")).toHaveTextContent("2");

    await user.click(screen.getByRole("button", { name: /Get 2 Emails/i }));

    await waitFor(() => {
      expect(emailsApi.purchaseEmailBatch).toHaveBeenCalledWith({
        site: "telegram.com",
        domain: "outlook.com",
        count: 2,
      });
      expect(screen.getByRole("button", { name: "Email #1" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Email #2" })).toBeInTheDocument();
    });
  });

  it("renders ServiceUnavailable on 503 maintenance error", async () => {
    vi.mocked(emailsApi.getEmailDomains).mockRejectedValueOnce(
      new ApiClientError(
        "Disposable Emails service is under maintenance.",
        503,
        "service_unavailable"
      )
    );

    render(<DisposableEmailsView />);

    await waitFor(() => {
      expect(
        screen.getByText("Disposable Emails Unavailable")
      ).toBeInTheDocument();
      expect(
        screen.getByText("Disposable Emails service is under maintenance.")
      ).toBeInTheDocument();
    });
  });
});
