import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GuestNavbar } from "./GuestNavbar";
import { ThemeProvider } from "@/components/shared/theme-provider";

function renderWithTheme(ui: React.ReactElement) {
  return render(
    <ThemeProvider attribute="class" defaultTheme="light">
      {ui}
    </ThemeProvider>
  );
}

describe("GuestNavbar", () => {
  it("renders the brand logo linking to home", () => {
    renderWithTheme(<GuestNavbar />);
    const brandLink = screen.getByRole("link", { name: /korak digitals/i });
    expect(brandLink).toHaveAttribute("href", "/");
  });

  it("renders navigation links to homepage sections and about page", () => {
    renderWithTheme(<GuestNavbar />);
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Services" })).toHaveAttribute("href", "/#services");
    expect(screen.getByRole("link", { name: "How It Works" })).toHaveAttribute("href", "/#how-it-works");
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
  });

  it("renders auth action links for Log In and Get Started", () => {
    renderWithTheme(<GuestNavbar />);
    const loginLinks = screen.getAllByRole("link", { name: "Log In" });
    const registerLinks = screen.getAllByRole("link", { name: "Get Started" });

    expect(loginLinks[0]).toHaveAttribute("href", "/login");
    expect(registerLinks[0]).toHaveAttribute("href", "/register");
  });

  it("renders Go to Dashboard CTA when user is authenticated", () => {
    renderWithTheme(<GuestNavbar isAuthenticated />);
    const dashboardLink = screen.getByRole("link", { name: /go to dashboard/i });
    expect(dashboardLink).toHaveAttribute("href", "/overview");
    expect(screen.queryByRole("link", { name: "Log In" })).not.toBeInTheDocument();
  });
});
