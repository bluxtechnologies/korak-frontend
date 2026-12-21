import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmailVerificationBanner } from "./EmailVerificationBanner";
import type { AuthUser } from "@/features/auth/api";

describe("EmailVerificationBanner", () => {
  const unverifiedUser: AuthUser = {
    id: "usr_unverified_1",
    name: "Collins Okeke",
    username: "collins",
    email: "collins@example.com",
    email_verified_at: null,
    created_at: "2026-11-20T10:00:00Z",
  };

  const verifiedUser: AuthUser = {
    id: "usr_verified_1",
    name: "Collins Okeke",
    username: "collins",
    email: "collins@example.com",
    email_verified_at: "2026-11-20T12:00:00Z",
    created_at: "2026-11-20T10:00:00Z",
  };

  it("does not render when the user email is already verified", () => {
    const { container } = render(<EmailVerificationBanner user={verifiedUser} />);
    expect(container).toBeEmptyDOMElement();
    expect(
      screen.queryByTestId("email-verification-banner")
    ).not.toBeInTheDocument();
  });

  it("renders a compact, button-free verification notice when email is unverified", () => {
    render(<EmailVerificationBanner user={unverifiedUser} />);

    const banner = screen.getByTestId("email-verification-banner");
    expect(banner).toBeInTheDocument();
    expect(
      screen.getByText(/Please verify your email address/i)
    ).toBeInTheDocument();
    expect(screen.getByText("collins@example.com")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
