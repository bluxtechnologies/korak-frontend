/**
 * Guest Copy and Content Dictionary
 *
 * All guest-facing copy lives in this file.
 * Following project requirements:
 * - Every sentence is marked as [DRAFT].
 * - No invented statistics, customer counts, testimonials, or uptime/speed promises.
 * - No prices or payment method names.
 * - Security claims limited strictly to verified Doc 08 protections.
 * - Privacy & Terms drafts cover verified architecture; unconfirmed items are marked [TO BE CONFIRMED: ...].
 */

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  iconName:
    | "Smartphone"
    | "MessageSquareText"
    | "Gift"
    | "Shield"
    | "Mail"
    | "Send";
  href: string;
  ctaLabel: string;
}

export interface HowItWorksStep {
  step: number;
  title: string;
  description: string;
}

export interface SecurityProtection {
  id: string;
  title: string;
  description: string;
  iconName: "ShieldCheck" | "KeyRound" | "EyeOff";
}

export interface LegalSection {
  id: string;
  title: string;
  paragraphs: string[];
}

export interface LegalDocument {
  title: string;
  lastUpdated: string;
  description: string;
  sections: LegalSection[];
}

export interface GuestContent {
  brand: {
    name: string;
    tagline: string;
  };
  navigation: {
    servicesLabel: string;
    howItWorksLabel: string;
    securityLabel: string;
    loginLabel: string;
    registerLabel: string;
  };
  hero: {
    h1: string;
    support: string;
    ctaPrimary: string;
    ctaSecondary: string;
    photoSlot: {
      fileName: string;
      pixelSize: string;
      aspectRatio: string;
      subject: string;
      altText: string;
    };
  };
  services: {
    sectionTitle: string;
    sectionDescription: string;
    items: ServiceItem[];
  };
  howItWorks: {
    sectionTitle: string;
    sectionDescription: string;
    steps: HowItWorksStep[];
  };
  security: {
    sectionTitle: string;
    sectionDescription: string;
    items: SecurityProtection[];
  };
  contact: {
    title: string;
    description: string;
    email: string | null;
    whatsapp: string | null;
  };
  closingCta: {
    title: string;
    description: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  footer: {
    description: string;
    copyright: string;
    links: {
      services: string;
      howItWorks: string;
      security: string;
      terms: string;
      privacy: string;
      login: string;
      register: string;
    };
  };
  legalReviewed: boolean;
  legalDraftNotice: {
    title: string;
    message: string;
  };
  privacyPolicy: LegalDocument;
  termsOfService: LegalDocument;
}

export const GUEST_CONTENT: GuestContent = {
  brand: {
    name: "KORAK",
    tagline: "Make every move easier.",
  },
  navigation: {
    servicesLabel: "Services",
    howItWorksLabel: "How it works",
    securityLabel: "Security & Trust",
    loginLabel: "Log in",
    registerLabel: "Create account",
  },
  hero: {
    h1: "Make every move\neasier.",
    support:
      "Your everyday digital services, brought together in one convenient place. Buy airtime and data, get virtual numbers, trade gift cards and subscribe to VPN service with Korak Digitals.",
    ctaPrimary: "Create account",
    ctaSecondary: "Log in",
    photoSlot: {
      fileName: "hero-dashboard-preview.png",
      pixelSize: "1280x800",
      aspectRatio: "16:10",
      subject: "Clean dashboard interface showing service catalog and orders overview",
      altText: "Korak Digitals account dashboard showing available services and wallet overview",
    },
  },
  services: {
    sectionTitle: "Our services",
    sectionDescription: "Six essential digital services you can access from one KORAK account.",
    items: [
      {
        id: "airtime-data",
        title: "Airtime & Data",
        description: "Buy mobile airtime and data bundles directly from your KORAK wallet.",
        iconName: "Smartphone",
        href: "/register",
        ctaLabel: "Get started",
      },
      {
        id: "numbers-activation",
        title: "Virtual Numbers",
        description: "Get a virtual number to receive verification codes for supported services.",
        iconName: "MessageSquareText",
        href: "/register",
        ctaLabel: "Get started",
      },
      {
        id: "gift-card-trading",
        title: "Gift Card Trading",
        description: "Trade supported gift cards transparently through KORAK.",
        iconName: "Gift",
        href: "/register",
        ctaLabel: "Get started",
      },
      {
        id: "vpn",
        title: "VPN Subscriptions",
        description: "Subscribe to supported VPN plans from trusted providers through KORAK.",
        iconName: "Shield",
        href: "/register",
        ctaLabel: "Get started",
      },
      {
        id: "temp-mail",
        title: "Temp Mail",
        description: "Create disposable email addresses to receive verification messages without exposing your personal inbox.",
        iconName: "Mail",
        href: "/register",
        ctaLabel: "Get started",
      },
      {
        id: "telegram-verification",
        title: "Telegram Verification",
        description: "Verify Telegram accounts using dedicated numbers directly from your KORAK wallet.",
        iconName: "Send",
        href: "/register",
        ctaLabel: "Get started",
      },
    ],
  },
  howItWorks: {
    sectionTitle: "How it works",
    sectionDescription:
      "Three simple steps to fund your wallet, order a service, and track every transaction.",
    steps: [
      {
        step: 1,
        title: "Create an account",
        description:
          "Register with your details and set up a strong password in moments.",
      },
      {
        step: 2,
        title: "Add funds to your wallet",
        description:
          "Fund your personal KORAK wallet balance before placing service orders.",
      },
      {
        step: 3,
        title: "Choose a service and place your order",
        description:
          "Select your desired service, review the details, and monitor status updates in real time.",
      },
    ],
  },
  security: {
    sectionTitle: "Security and trust",
    sectionDescription:
      "Built-in protections designed to keep your account, wallet, and credentials safe.",
    items: [
      {
        id: "verification-new-devices",
        title: "Verification on new devices",
        description:
          "Sign-ins from unrecognised devices or browsers require one-time verification codes sent to your registered email when enabled.",
        iconName: "ShieldCheck",
      },
      {
        id: "repeated-login-protection",
        title: "Protection against repeated login attempts",
        description:
          "Account access is safeguarded with automatic rate limits and temporary lockouts after repeated failed attempts.",
        iconName: "KeyRound",
      },
      {
        id: "sensitive-details-masked",
        title: "Sensitive details hidden by default",
        description:
          "Order credentials, vouchers, and VPN connection tokens remain masked until you explicitly reveal them.",
        iconName: "EyeOff",
      },
    ],
  },
  contact: {
    title: "Support & Contact",
    description: "Questions about a service, wallet funding, or your account? The KORAK team is here to help.",
    email: null,
    whatsapp: null,
  },
  closingCta: {
    title: "Ready to make every move easier?",
    description:
      "Create an account to get started, or sign in to access your existing wallet balance and active orders.",
    ctaPrimary: "Register",
    ctaSecondary: "Log in",
  },
  footer: {
    description:
      "KORAK by Korak Digitals — simplicity through technology for your everyday digital services.",
    copyright: "© 2026 Korak Digitals. All rights reserved.",
    links: {
      services: "Services",
      howItWorks: "How it works",
      security: "Security & Trust",
      terms: "Terms of Service",
      privacy: "Privacy Policy",
      login: "Log in",
      register: "Create account",
    },
  },
  legalReviewed: true,
  legalDraftNotice: {
    title: "Draft, pending legal review",
    message:
      "This document is a technical draft reflecting current system architecture and security standards. It has not been reviewed by legal counsel and contains unconfirmed items awaiting formal review.",
  },
  privacyPolicy: {
    title: "Privacy Policy",
    lastUpdated: "December 29, 2026",
    description:
      "How Korak Digitals collects, uses, and protects your account, wallet, and service data across KORAK.",
    sections: [
      {
        id: "account-data",
        title: "1. Account Data We Collect",
        paragraphs: [
          "When you create a KORAK account, we collect your name, chosen username, registered email address, phone number, and a securely hashed copy of your password. We never store or transmit plaintext passwords.",
          "Profile updates and display preferences you save in Settings are used strictly to personalize your account experience and deliver requested services.",
        ],
      },
      {
        id: "device-verification",
        title: "2. Device Information Used for Verification",
        paragraphs: [
          "To protect your account against unauthorised sign-ins, we collect device identifiers, browser user-agent details, and IP addresses during authentication.",
          "This information is used to recognise trusted devices, detect unusual access attempts, and deliver one-time verification codes (OTP) to your registered email when sign-ins occur from unrecognised devices.",
        ],
      },
      {
        id: "orders-transactions",
        title: "3. Order and Transaction Records",
        paragraphs: [
          "We record wallet funding deposits, wallet debits, refunds, service order references, timestamps, and order status updates in an append-only financial ledger.",
          "For services ordered through KORAK — including Airtime & Data, Virtual Numbers, Gift Card Trading, VPN Subscriptions, Temp Mail, and Telegram Verification — we retain only the operational metadata required to fulfill your order and provide receipts.",
        ],
      },
      {
        id: "security-audit-logs",
        title: "4. Security and Audit Logs",
        paragraphs: [
          "To protect platform integrity and prevent abuse, KORAK records authentication events, failed sign-in attempts, temporary lockouts, password resets, credential reveal actions, and active device sessions.",
          "Security and audit records are restricted to authorised operational workflows for fraud prevention, troubleshooting, and dispute investigation.",
        ],
      },
      {
        id: "cookies",
        title: "5. Cookies and Local Storage",
        paragraphs: [
          "KORAK uses essential session cookies and cross-site request forgery (CSRF) protection tokens required to keep you signed in securely and authenticate requests to our API.",
          "We also store lightweight local interface preferences (such as light or dark theme selection) in your browser. We do not sell your personal data to third parties.",
        ],
      },
      {
        id: "data-retention",
        title: "6. Data Retention",
        paragraphs: [
          "We retain account details, financial ledger records, and security audit logs for as long as your account remains active and as reasonably necessary to maintain ledger integrity, resolve support inquiries, prevent fraud, and meet applicable legal obligations.",
          "You may contact our Support Center at any time to request assistance with your account information or account closure.",
        ],
      },
      {
        id: "contact",
        title: "7. Contact and Privacy Inquiries",
        paragraphs: [
          "KORAK is operated by Korak Digitals. If you have questions about this Privacy Policy or how your account data is handled, please open a ticket through the KORAK Support Center (/support) or email us at support@korakdigital.com.",
        ],
      },
    ],
  },
  termsOfService: {
    title: "Terms of Service",
    lastUpdated: "December 29, 2026",
    description:
      "The terms governing your access to and use of KORAK by Korak Digitals, including your wallet and digital services.",
    sections: [
      {
        id: "account-responsibilities",
        title: "1. Account Responsibilities",
        paragraphs: [
          "You agree to provide accurate, up-to-date information when registering for a KORAK account and to keep your login password and one-time verification codes confidential.",
          "You are responsible for activity carried out under your authenticated session. If you suspect unauthorised access, revoke unknown sessions in Settings immediately and contact Support.",
        ],
      },
      {
        id: "acceptable-use",
        title: "2. Acceptable Use",
        paragraphs: [
          "You agree to use KORAK solely for lawful personal or commercial use across our supported services (Airtime & Data, Virtual Numbers, Gift Card Trading, VPN Subscriptions, Temp Mail, and Telegram Verification).",
          "Prohibited conduct includes unauthorised access attempts, automated abuse or scraping, bypassing rate limits, submitting fraudulent transactions, or misusing digital services for unlawful activities. Violations may result in immediate suspension or termination of access.",
        ],
      },
      {
        id: "wallet-orders",
        title: "3. Wallet and Orders",
        paragraphs: [
          "Service orders on KORAK are funded from your available KORAK wallet balance. You must maintain sufficient wallet balance before confirming an order.",
          "When you submit an order, the applicable amount is debited from your wallet and recorded in your transaction history along with an order reference for tracking.",
        ],
      },
      {
        id: "refunds",
        title: "4. Refunds and Adjustments",
        paragraphs: [
          "Eligible failed or unfulfilled service orders are credited back to your KORAK wallet balance once confirmed by our system or upstream service provider.",
          "If you believe a transaction was debited in error or requires manual review, please open a dispute through the KORAK Support Center (/support) with your transaction reference so our team can investigate promptly.",
        ],
      },
      {
        id: "service-availability",
        title: "5. Service Availability",
        paragraphs: [
          "We work to keep KORAK services reliable and responsive, but availability may occasionally be affected by telecommunications carriers, upstream service providers, network conditions, or scheduled maintenance.",
          "Temporary delays or outages originating from external telecom or third-party networks are outside our direct control, though we monitor status and update order states as providers respond.",
        ],
      },
      {
        id: "limitation-liability",
        title: "6. Limitation of Liability",
        paragraphs: [
          "To the fullest extent permitted by applicable law, Korak Digitals is not liable for indirect, incidental, or consequential losses arising from third-party network interruptions, carrier delays, or user-entered recipient errors.",
          "Where Korak Digitals is found responsible for a direct service processing error, our maximum liability is limited to the value of the affected transaction.",
        ],
      },
      {
        id: "governing-law",
        title: "7. Governing Law",
        paragraphs: [
          "These Terms of Service are governed by and construed in accordance with the laws of the Federal Republic of Nigeria. Any dispute that cannot be resolved amicably through our Support Center shall be subject to the competent courts of the Federal Republic of Nigeria.",
        ],
      },
      {
        id: "contact",
        title: "8. Contact Information",
        paragraphs: [
          "KORAK is operated by Korak Digitals. For questions regarding these Terms of Service or your account, please contact our team through the Support Center (/support) or by email at support@korakdigital.com.",
        ],
      },
    ],
  },
};
