import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import {
  PwaInstallProvider,
  PwaInstallBanner,
  usePwaInstall,
  type BeforeInstallPromptEvent,
} from "./index";

function PwaStatusTrigger() {
  const { canOfferInstall, isInstalled, promptInstall } = usePwaInstall();
  return (
    <div>
      <span data-testid="can-offer">{String(canOfferInstall)}</span>
      <span data-testid="is-installed">{String(isInstalled)}</span>
      <button type="button" onClick={() => void promptInstall()}>
        Trigger Install
      </button>
    </div>
  );
}

describe("PWA Install Experience", () => {
  const originalUserAgent = navigator.userAgent;

  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    Object.defineProperty(navigator, "userAgent", {
      value: originalUserAgent,
      configurable: true,
    });
  });

  it("captures beforeinstallprompt, displays dashboard banner, and invokes native prompt", async () => {
    const user = userEvent.setup();
    const promptSpy = vi.fn().mockResolvedValue(undefined);

    render(
      <PwaInstallProvider>
        <PwaInstallBanner />
        <PwaStatusTrigger />
      </PwaInstallProvider>
    );

    // Initially hidden when browser has not fired beforeinstallprompt
    expect(screen.queryByTestId("pwa-install-banner")).not.toBeInTheDocument();

    const event = new Event("beforeinstallprompt") as BeforeInstallPromptEvent;
    Object.defineProperty(event, "prompt", { value: promptSpy });
    Object.defineProperty(event, "userChoice", {
      value: Promise.resolve({ outcome: "accepted", platform: "web" }),
    });

    act(() => {
      window.dispatchEvent(event);
    });

    expect(await screen.findByTestId("pwa-install-banner")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /install app/i }));

    await waitFor(() => {
      expect(promptSpy).toHaveBeenCalledTimes(1);
      expect(screen.queryByTestId("pwa-install-banner")).not.toBeInTheDocument();
      expect(screen.getByTestId("is-installed").textContent).toBe("true");
    });
  });

  it("snoozes the install banner for 7 days when dismissed", async () => {
    const user = userEvent.setup();

    render(
      <PwaInstallProvider>
        <PwaInstallBanner />
      </PwaInstallProvider>
    );

    const event = new Event("beforeinstallprompt") as BeforeInstallPromptEvent;
    Object.defineProperty(event, "prompt", { value: vi.fn() });
    Object.defineProperty(event, "userChoice", {
      value: Promise.resolve({ outcome: "dismissed", platform: "web" }),
    });

    act(() => {
      window.dispatchEvent(event);
    });

    expect(await screen.findByTestId("pwa-install-banner")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /dismiss install prompt/i }));

    expect(screen.queryByTestId("pwa-install-banner")).not.toBeInTheDocument();
    const storedUntil = Number(localStorage.getItem("korak_pwa_install_dismissed_until"));
    expect(storedUntil).toBeGreaterThan(Date.now());
  });

  it("shows iOS Safari install guide modal when user taps install on iOS", async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, "userAgent", {
      value:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
      configurable: true,
    });

    render(
      <PwaInstallProvider>
        <PwaInstallBanner />
      </PwaInstallProvider>
    );

    const button = await screen.findByRole("button", { name: /how to install/i });
    await user.click(button);

    expect(await screen.findByTestId("ios-install-guide-modal")).toBeInTheDocument();
    expect(screen.getByText(/1\. Tap the Share button/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. Tap/i)).toBeInTheDocument();
  });
});
