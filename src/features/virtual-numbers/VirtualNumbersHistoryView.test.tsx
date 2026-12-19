import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { VirtualNumbersHistoryView } from "./VirtualNumbersHistoryView";
import * as smsApi from "./api";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
  }),
}));

vi.mock("./api", async () => {
  const actual = await vi.importActual<typeof smsApi>("./api");
  return {
    ...actual,
    listSmsActivations: vi.fn(),
  };
});

describe("VirtualNumbersHistoryView", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders paginated activations and opens live console when clicking a waiting_sms row", async () => {
    const user = userEvent.setup();
    vi.mocked(smsApi.listSmsActivations).mockResolvedValueOnce({
      data: [
        {
          id: "act_1",
          reference: "SMS-WAIT01",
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
          expires_at: "2026-12-19T14:30:00+00:00",
          received_at: null,
          cancelled_at: null,
          completed_at: null,
          refunded_at: null,
          created_at: "2026-12-19T14:15:00+00:00",
        },
      ],
      meta: { current_page: 1, per_page: 15, total: 1, last_page: 1 },
    });

    render(<VirtualNumbersHistoryView />);

    const row = await screen.findByTestId("activation-row-SMS-WAIT01");
    await user.click(row);

    expect(mockPush).toHaveBeenCalledWith("/virtual-numbers?ref=SMS-WAIT01");
  });

  it("filters by service_code when submitting the filter form", async () => {
    const user = userEvent.setup();
    vi.mocked(smsApi.listSmsActivations).mockResolvedValue({
      data: [],
      meta: { current_page: 1, per_page: 15, total: 0, last_page: 1 },
    });

    render(<VirtualNumbersHistoryView />);

    await waitFor(() => {
      expect(smsApi.listSmsActivations).toHaveBeenCalledTimes(1);
    });

    await user.type(
      screen.getByLabelText(/filter by service code/i),
      "tg"
    );
    await user.click(screen.getByRole("button", { name: /^filter$/i }));

    await waitFor(() => {
      expect(smsApi.listSmsActivations).toHaveBeenLastCalledWith({
        status: undefined,
        service_code: "tg",
        per_page: 15,
        page: 1,
      });
    });
  });
});
