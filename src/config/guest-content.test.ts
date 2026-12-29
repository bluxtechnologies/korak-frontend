import { describe, expect, it } from "vitest";
import { GUEST_CONTENT, type GuestContent } from "./guest-content";

describe("guest-content dictionary", () => {
  it("keeps finalized public website copy clean without [DRAFT] markers", () => {
    expect(GUEST_CONTENT.hero.h1).not.toContain("[DRAFT]");
    expect(GUEST_CONTENT.hero.support).not.toContain("[DRAFT]");
    expect(GUEST_CONTENT.services.sectionTitle).not.toContain("[DRAFT]");
    expect(GUEST_CONTENT.services.sectionDescription).not.toContain("[DRAFT]");
    expect(GUEST_CONTENT.howItWorks.sectionTitle).not.toContain("[DRAFT]");
    expect(GUEST_CONTENT.howItWorks.sectionDescription).not.toContain("[DRAFT]");
    expect(GUEST_CONTENT.security.sectionTitle).not.toContain("[DRAFT]");
    expect(GUEST_CONTENT.security.sectionDescription).not.toContain("[DRAFT]");
    expect(GUEST_CONTENT.closingCta.title).not.toContain("[DRAFT]");
    expect(GUEST_CONTENT.closingCta.description).not.toContain("[DRAFT]");

    GUEST_CONTENT.services.items.forEach((item) => {
      expect(item.description.length).toBeGreaterThan(0);
      expect(item.description).not.toContain("[DRAFT]");
    });

    GUEST_CONTENT.howItWorks.steps.forEach((step) => {
      expect(step.description.length).toBeGreaterThan(0);
      expect(step.description).not.toContain("[DRAFT]");
    });

    GUEST_CONTENT.security.items.forEach((item) => {
      expect(item.description.length).toBeGreaterThan(0);
      expect(item.description).not.toContain("[DRAFT]");
    });
  });

  it("contains no forbidden buzzwords or non-standard claims", () => {
    const serialized = JSON.stringify(GUEST_CONTENT).toLowerCase();
    expect(serialized).not.toContain("bank-grade");
    expect(serialized).not.toContain("100% safe");
    expect(serialized).not.toContain("unbreakable");
    expect(serialized).not.toContain("guaranteed speed");
    expect(serialized).not.toContain("instant delivery");
  });

  it("does not name specific payment methods", () => {
    const serialized = JSON.stringify(GUEST_CONTENT.howItWorks).toLowerCase();
    expect(serialized).not.toContain("card");
    expect(serialized).not.toContain("stripe");
    expect(serialized).not.toContain("paypal");
    expect(serialized).not.toContain("crypto");
    expect(serialized).not.toContain("paystack");
    expect(serialized).not.toContain("flutterwave");
  });

  it("defines six services with required titles and registration CTAs", () => {
    expect(GUEST_CONTENT.services.items).toHaveLength(6);
    const titles = GUEST_CONTENT.services.items.map((s) => s.title);
    expect(titles).toEqual([
      "Airtime & Data",
      "Virtual Numbers",
      "Gift Card Trading",
      "VPN Subscriptions",
      "Temp Mail",
      "Telegram Verification",
    ]);
    GUEST_CONTENT.services.items.forEach((item) => {
      expect(item.href).toBe("/register");
      expect(item.ctaLabel).toBe("Get started");
    });
  });

  it("defines exactly three how-it-works steps in sequence", () => {
    expect(GUEST_CONTENT.howItWorks.steps).toHaveLength(3);
    expect(GUEST_CONTENT.howItWorks.steps[0].title).toBe("Create an account");
    expect(GUEST_CONTENT.howItWorks.steps[1].title).toBe("Add funds to your wallet");
    expect(GUEST_CONTENT.howItWorks.steps[2].title).toBe(
      "Choose a service and place your order"
    );
  });

  it("defines only the three Doc 08 security protections", () => {
    expect(GUEST_CONTENT.security.items).toHaveLength(3);
    const titles = GUEST_CONTENT.security.items.map((p) => p.title);
    expect(titles).toEqual([
      "Verification on new devices",
      "Protection against repeated login attempts",
      "Sensitive details hidden by default",
    ]);
  });

  it("specifies complete photo slot metadata for the hero", () => {
    const slot = GUEST_CONTENT.hero.photoSlot;
    expect(slot.fileName).toBe("hero-dashboard-preview.png");
    expect(slot.pixelSize).toBe("1280x800");
    expect(slot.aspectRatio).toBe("16:10");
    expect(slot.subject).toBeTruthy();
    expect(slot.altText).toBeTruthy();
  });

  /* -------------------------------------------------------------
   * F7A.3 Legal Content & Review Guardrails
   * ------------------------------------------------------------- */
  it("marks legalReviewed true with zero [DRAFT] or [TO BE CONFIRMED] placeholders", () => {
    expect(GUEST_CONTENT.legalReviewed).toBe(true);
    const legalText = JSON.stringify({
      privacy: GUEST_CONTENT.privacyPolicy,
      terms: GUEST_CONTENT.termsOfService,
    });
    expect(legalText).not.toContain("[DRAFT]");
    expect(legalText).not.toContain("[TO BE CONFIRMED");
  });

  it("enforces safety invariant: legalReviewed cannot be true if '[TO BE CONFIRMED' text remains", () => {
    function validateLegalContent(content: GuestContent) {
      const legalText = JSON.stringify({
        privacy: content.privacyPolicy,
        terms: content.termsOfService,
      });

      if (content.legalReviewed && legalText.includes("[TO BE CONFIRMED")) {
        throw new Error(
          "Safety Invariant Violation: legalReviewed flag cannot be set to true while '[TO BE CONFIRMED' placeholders remain in legal documents."
        );
      }
      return true;
    }

    // Must pass in current state (legalReviewed: true with clean copy)
    expect(validateLegalContent(GUEST_CONTENT)).toBe(true);

    // Must fail if legalReviewed is true with unconfirmed placeholders injected
    const mockReviewedWithTbc: GuestContent = {
      ...GUEST_CONTENT,
      legalReviewed: true,
      privacyPolicy: {
        ...GUEST_CONTENT.privacyPolicy,
        lastUpdated: "[TO BE CONFIRMED: Date]",
      },
    };
    expect(() => validateLegalContent(mockReviewedWithTbc)).toThrow(
      /Safety Invariant Violation/
    );
  });

  it("does not claim compliance with any named legal regulations in legal documents", () => {
    const legalText = JSON.stringify({
      privacy: GUEST_CONTENT.privacyPolicy,
      terms: GUEST_CONTENT.termsOfService,
    }).toLowerCase();

    expect(legalText).not.toContain("gdpr");
    expect(legalText).not.toContain("ccpa");
    expect(legalText).not.toContain("ndpr");
    expect(legalText).not.toContain("hipaa");
  });

  it("covers all required Privacy Policy sections cleanly", () => {
    const sectionIds = GUEST_CONTENT.privacyPolicy.sections.map((s) => s.id);
    expect(sectionIds).toContain("account-data");
    expect(sectionIds).toContain("device-verification");
    expect(sectionIds).toContain("orders-transactions");
    expect(sectionIds).toContain("security-audit-logs");
    expect(sectionIds).toContain("cookies");
    expect(sectionIds).toContain("data-retention");
    expect(sectionIds).toContain("contact");

    const privacyJson = JSON.stringify(GUEST_CONTENT.privacyPolicy);
    expect(privacyJson).toContain("support@korakdigital.com");
    expect(privacyJson).not.toContain("[TO BE CONFIRMED");
  });

  it("covers all required Terms of Service sections cleanly", () => {
    const sectionIds = GUEST_CONTENT.termsOfService.sections.map((s) => s.id);
    expect(sectionIds).toContain("account-responsibilities");
    expect(sectionIds).toContain("acceptable-use");
    expect(sectionIds).toContain("wallet-orders");
    expect(sectionIds).toContain("refunds");
    expect(sectionIds).toContain("service-availability");
    expect(sectionIds).toContain("limitation-liability");
    expect(sectionIds).toContain("governing-law");
    expect(sectionIds).toContain("contact");

    const termsJson = JSON.stringify(GUEST_CONTENT.termsOfService);
    expect(termsJson).toContain("Federal Republic of Nigeria");
    expect(termsJson).toContain("support@korakdigital.com");
    expect(termsJson).not.toContain("[TO BE CONFIRMED");
  });
});
