import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MobileBottomNav } from "./MobileBottomNav";

describe("MobileBottomNav", () => {
  it("renders exactly four navigation destinations in order", () => {
    render(<MobileBottomNav currentPath="/overview" />);

    const nav = screen.getByRole("navigation", { name: "Mobile Navigation" });
    const links = Array.from(nav.querySelectorAll("a"));

    expect(links).toHaveLength(4);
    expect(links.map((link) => link.textContent)).toEqual([
      "Home",
      "Wallet",
      "Transactions",
      "Menu",
    ]);
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/overview",
      "/wallet",
      "/transactions",
      "/menu",
    ]);
  });

  it("marks the matching route with aria-current='page' and a bottom yellow indicator", () => {
    const { rerender } = render(<MobileBottomNav currentPath="/overview" />);

    const homeLink = screen.getByRole("link", { name: "Home" });
    const walletLink = screen.getByRole("link", { name: "Wallet" });

    expect(homeLink).toHaveAttribute("aria-current", "page");
    expect(walletLink).not.toHaveAttribute("aria-current");
    expect(homeLink.querySelector(".bg-primary")).toBeInTheDocument();
    expect(walletLink.querySelector(".bg-primary")).not.toBeInTheDocument();

    rerender(<MobileBottomNav currentPath="/settings" />);
    const menuLink = screen.getByRole("link", { name: "Menu" });
    expect(menuLink).toHaveAttribute("aria-current", "page");
    expect(menuLink.querySelector(".bg-primary")).toBeInTheDocument();
  });

  it("spawns a clipped tap ripple on pointer down", () => {
    render(<MobileBottomNav currentPath="/overview" />);

    const walletLink = screen.getByRole("link", { name: "Wallet" });
    Object.defineProperty(walletLink, "getBoundingClientRect", {
      value: () => ({
        left: 100,
        top: 600,
        width: 80,
        height: 64,
        right: 180,
        bottom: 664,
        x: 100,
        y: 600,
        toJSON: () => {},
      }),
    });

    fireEvent.pointerDown(walletLink, { clientX: 140, clientY: 632 });

    const ripple = walletLink.querySelector(".korak-nav-ripple");
    expect(ripple).toBeInTheDocument();
  });
});
