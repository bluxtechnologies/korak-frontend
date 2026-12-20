import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { ApiClientError } from "@/lib/api/client";
import { ActiveSmsTerminal } from "./ActiveSmsTerminal";
import * as smsApi from "./api";

vi.mock("./api", async () => {
  const actual = await vi.importActual<typeof smsApi>("./api");
  return {
    ...actual,
    getSmsActivation: vi.fn(),
    resendSmsActivation: vi.fn(),
    finishSmsActivation: vi.fn(),
    cancelSmsActivation: vi.fn(),
  };
});

vi.mock("@/components/ui/sonner", () => ({
  showToast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

const WAITING_ACTIVATION: smsApi.SmsActivation = {
  id: "01m8b9zv5x4gzapcwtss4cpkhw",
  reference: "SMS-A1B2C3D4E5",
  service_code: "wa",
  service_name: "WhatsApp",
  country_id: 6,
  country_name: "Indonesia",
  country_phone_code: "62",
  operator: "any",
  phone_number: "6281234567890",
  sms_code: null,
  sms_text: null,
  amount: 46500,
  amount_formatted: "₦465.00",
  currency: "NGN",
  status: "waiting_sms",
  status_label: "Waiting SMS",
  can_resend_sms: true,
  expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
  received_at: null,
  cancelled_at: null,
  completed_at: null,
  refunded_at: null,
  created_at: new Date().toISOString(),
};

describe("ActiveSmsTerminal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders number, resend/finish/cancel actions, and omits Replace Number", () => {
    render(<ActiveSmsTerminal activation={WAITING_ACTIVATION} />);

    expect(screen.getByTestId("activation-phone-number")).toHaveTextContent(
      "6281234567890"
    );
    expect(screen.getByRole("button", { name: /resend sms/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /done \/ finish/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^cancel$/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /replace/i })).not.toBeInTheDocument();
  });

  it("requires auto-refund confirmation before calling cancel and handles 422 early_cancel_denied", async () => {
    const user = userEvent.setup();
    vi.mocked(smsApi.cancelSmsActivation).mockRejectedValueOnce(
      new ApiClientError(
        "Minimum activation period must pass before cancelling.",
        422,
        "early_cancel_denied",
        { retry_after_seconds: 120 as unknown as string[] }
      )
    );

    render(<ActiveSmsTerminal activation={WAITING_ACTIVATION} />);

    await user.click(screen.getByRole("button", { name: /^cancel$/i }));

    expect(
      screen.getByText(/your wallet will be refunded automatically\./i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /cancel & refund/i }));

    await waitFor(() => {
      expect(smsApi.cancelSmsActivation).toHaveBeenCalledWith("SMS-A1B2C3D4E5");
      expect(screen.getByTestId("activation-action-error")).toHaveTextContent(
        /minimum activation period must pass before cancelling/i
      );
    });
  });

  it("cancels and updates status to Cancelled & Refunded when confirmed before OTP arrives", async () => {
    const user = userEvent.setup();
    vi.mocked(smsApi.cancelSmsActivation).mockResolvedValueOnce({
      ...WAITING_ACTIVATION,
      status: "cancelled",
      status_label: "Cancelled & Refunded",
      cancelled_at: new Date().toISOString(),
      refunded_at: new Date().toISOString(),
    });

    render(<ActiveSmsTerminal activation={WAITING_ACTIVATION} />);

    await user.click(screen.getByRole("button", { name: /^cancel$/i }));
    await user.click(screen.getByRole("button", { name: /cancel & refund/i }));

    await waitFor(() => {
      expect(screen.getByTestId("activation-status-badge")).toHaveTextContent(
        "Cancelled & Refunded"
      );
    });
  });

  it("polls every 4.5s and displays received OTP code when completed", async () => {
    vi.useFakeTimers();
    vi.mocked(smsApi.getSmsActivation).mockResolvedValueOnce({
      ...WAITING_ACTIVATION,
      status: "completed",
      status_label: "Completed",
      sms_code: "492018",
      sms_text: "Your WhatsApp code is 492-018",
    });

    render(<ActiveSmsTerminal activation={WAITING_ACTIVATION} />);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(4600);
    });

    expect(smsApi.getSmsActivation).toHaveBeenCalledWith("SMS-A1B2C3D4E5");
    expect(screen.getByTestId("received-otp-code")).toHaveTextContent("492018");
    expect(screen.getByText(/your whatsapp code is 492-018/i)).toBeInTheDocument();
  });
});
