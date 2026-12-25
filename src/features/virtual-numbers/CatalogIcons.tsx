"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Platform / Social Media Brand Icons (Inline SVG — 100% CSP-safe & crisp)
// ---------------------------------------------------------------------------

type ServiceBrandKey =
  | "whatsapp"
  | "telegram"
  | "google"
  | "youtube"
  | "openai"
  | "instagram"
  | "facebook"
  | "tiktok"
  | "twitter"
  | "discord"
  | "apple"
  | "microsoft"
  | "snapchat"
  | "paypal"
  | "amazon"
  | "uber"
  | "tinder"
  | "netflix"
  | "viber"
  | "linkedin"
  | "spotify"
  | "yahoo"
  | "signal"
  | "wechat"
  | "steam";

const SERVICE_CODE_MAP: Record<string, ServiceBrandKey> = {
  wa: "whatsapp",
  tg: "telegram",
  go: "google",
  yt: "youtube",
  dr: "openai",
  ig: "instagram",
  fb: "facebook",
  lf: "tiktok",
  tw: "twitter",
  ds: "discord",
  wx: "apple",
  mm: "microsoft",
  fu: "snapchat",
  ts: "paypal",
  am: "amazon",
  ub: "uber",
  oi: "tinder",
  nf: "netflix",
  vi: "viber",
  tn: "linkedin",
  mb: "yahoo",
  bw: "signal",
  wb: "wechat",
  mt: "steam",
};

function resolveServiceBrand(code: string, name: string): ServiceBrandKey | null {
  const c = (code || "").trim().toLowerCase();
  if (SERVICE_CODE_MAP[c]) return SERVICE_CODE_MAP[c];

  const n = (name || "").trim().toLowerCase();
  if (n.includes("whatsapp")) return "whatsapp";
  if (n.includes("telegram")) return "telegram";
  if (n.includes("youtube")) return "youtube";
  if (n.includes("google") || n.includes("gmail")) return "google";
  if (n.includes("openai") || n.includes("chatgpt")) return "openai";
  if (n.includes("instagram")) return "instagram";
  if (n.includes("facebook") || n.includes("meta")) return "facebook";
  if (n.includes("tiktok") || n.includes("douyin")) return "tiktok";
  if (
    n.includes("twitter") ||
    n === "x" ||
    n === "x.com" ||
    n.endsWith(".x.com") ||
    n.startsWith("x.com/")
  )
    return "twitter";
  if (n.includes("discord")) return "discord";
  if (n.includes("apple") || n.includes("icloud")) return "apple";
  if (n.includes("microsoft") || n.includes("outlook") || n.includes("azure")) return "microsoft";
  if (n.includes("snapchat")) return "snapchat";
  if (n.includes("paypal")) return "paypal";
  if (n.includes("amazon")) return "amazon";
  if (n.includes("uber")) return "uber";
  if (n.includes("tinder")) return "tinder";
  if (n.includes("netflix")) return "netflix";
  if (n.includes("viber")) return "viber";
  if (n.includes("linkedin")) return "linkedin";
  if (n.includes("spotify")) return "spotify";
  if (n.includes("yahoo")) return "yahoo";
  if (n.includes("signal")) return "signal";
  if (n.includes("wechat")) return "wechat";
  if (n.includes("steam")) return "steam";
  return null;
}

function getServiceInitials(name: string, code: string): string {
  const cleaned = (name || code || "?").trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export function ServiceBrandIcon({
  code,
  name,
  className,
}: {
  code: string;
  name: string;
  className?: string;
}) {
  const brand = resolveServiceBrand(code, name);
  const sizeClass = cn(
    "inline-flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-[6px]",
    className
  );

  switch (brand) {
    case "whatsapp":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#25D366" />
            <path
              d="M12.04 5.5a6.45 6.45 0 0 0-5.58 9.68L5.6 18.4l3.3-.86a6.45 6.45 0 1 0 3.14-12.04Zm0 11.73a5.28 5.28 0 0 1-2.69-.74l-.19-.11-1.96.51.52-1.91-.12-.2a5.28 5.28 0 1 1 4.44 2.45Zm2.9-3.95c-.16-.08-.94-.46-1.08-.52-.15-.05-.25-.08-.36.08-.11.16-.41.52-.5.62-.09.11-.19.12-.35.04-.16-.08-.67-.25-1.28-.79-.47-.42-.79-.94-.88-1.1-.09-.16-.01-.24.07-.32.07-.07.16-.19.24-.28.08-.09.11-.16.16-.27.05-.11.03-.2-.01-.28-.04-.08-.36-.86-.49-1.18-.13-.31-.26-.27-.36-.27h-.31c-.11 0-.28.04-.42.2-.15.16-.56.54-.56 1.32s.57 1.53.65 1.64c.08.11 1.12 1.71 2.72 2.4.38.16.68.26.91.33.38.12.73.1 1 .06.31-.05.94-.38 1.07-.75.13-.37.13-.69.09-.75-.04-.07-.15-.11-.31-.19Z"
              fill="#FFFFFF"
            />
          </svg>
        </span>
      );

    case "telegram":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#229ED9" />
            <path
              d="M17.9 7.1 15.6 17c-.17.74-.62.92-1.25.57l-3.46-2.55-1.67 1.61c-.18.18-.34.34-.7.34l.25-3.52 6.4-5.78c.28-.25-.06-.38-.43-.14l-7.91 4.98-3.41-1.06c-.74-.23-.76-.74.16-1.1l13.32-5.13c.62-.23 1.16.14.96 1.08Z"
              fill="#FFFFFF"
            />
          </svg>
        </span>
      );

    case "google":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#FFFFFF" stroke="#E5E7EB" />
            <path
              d="M18.2 12.15c0-.46-.04-.9-.12-1.33H12v2.52h3.48a2.98 2.98 0 0 1-1.29 1.95v1.62h2.08c1.22-1.12 1.93-2.78 1.93-4.76Z"
              fill="#4285F4"
            />
            <path
              d="M12 18.5c1.75 0 3.22-.58 4.29-1.59l-2.08-1.62c-.58.39-1.32.62-2.21.62-1.7 0-3.14-1.15-3.65-2.69H6.2v1.67A6.48 6.48 0 0 0 12 18.5Z"
              fill="#34A853"
            />
            <path
              d="M8.35 13.22a3.88 3.88 0 0 1 0-2.44V9.11H6.2a6.48 6.48 0 0 0 0 5.78l2.15-1.67Z"
              fill="#FBBC05"
            />
            <path
              d="M12 8.09c.95 0 1.81.33 2.48.97l1.86-1.86A6.23 6.23 0 0 0 12 5.5a6.48 6.48 0 0 0-5.8 3.61l2.15 1.67C8.86 9.24 10.3 8.09 12 8.09Z"
              fill="#EA4335"
            />
          </svg>
        </span>
      );

    case "youtube":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#FF0000" />
            <path d="M10 8.5v7l6-3.5-6-3.5Z" fill="#FFFFFF" />
          </svg>
        </span>
      );

    case "instagram":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <defs>
              <linearGradient id="korak-ig" x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F58529" />
                <stop offset="50%" stopColor="#DD2A7B" />
                <stop offset="100%" stopColor="#515BD4" />
              </linearGradient>
            </defs>
            <rect width="24" height="24" rx="6" fill="url(#korak-ig)" />
            <rect x="6" y="6" width="12" height="12" rx="3.5" fill="none" stroke="#FFFFFF" strokeWidth="1.7" />
            <circle cx="12" cy="12" r="2.8" fill="none" stroke="#FFFFFF" strokeWidth="1.7" />
            <circle cx="15.7" cy="8.3" r="0.9" fill="#FFFFFF" />
          </svg>
        </span>
      );

    case "facebook":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#1877F2" />
            <path
              d="M13.5 19v-6.2h2.1l.35-2.4H13.5V8.8c0-.7.2-1.15 1.2-1.15h1.35V5.5c-.24-.03-1.05-.1-2-.1-1.98 0-3.3 1.2-3.3 3.4v1.6H8.6v2.4h2.15V19h2.75Z"
              fill="#FFFFFF"
            />
          </svg>
        </span>
      );

    case "tiktok":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#111111" />
            <path
              d="M14.7 6.2c.6 1.1 1.6 1.8 2.8 1.9v2.1c-1 0-2-.3-2.8-.9v4.5a4.2 4.2 0 1 1-4.2-4.2c.2 0 .5 0 .7.1v2.2a2 2 0 1 0 1.4 1.9V6.2h2.1Z"
              fill="#25F4EE"
              transform="translate(-0.5 -0.4)"
            />
            <path
              d="M14.7 6.2c.6 1.1 1.6 1.8 2.8 1.9v2.1c-1 0-2-.3-2.8-.9v4.5a4.2 4.2 0 1 1-4.2-4.2c.2 0 .5 0 .7.1v2.2a2 2 0 1 0 1.4 1.9V6.2h2.1Z"
              fill="#FE2C55"
              transform="translate(0.5 0.4)"
            />
            <path
              d="M14.7 6.2c.6 1.1 1.6 1.8 2.8 1.9v2.1c-1 0-2-.3-2.8-.9v4.5a4.2 4.2 0 1 1-4.2-4.2c.2 0 .5 0 .7.1v2.2a2 2 0 1 0 1.4 1.9V6.2h2.1Z"
              fill="#FFFFFF"
            />
          </svg>
        </span>
      );

    case "twitter":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#141416" />
            <path
              d="M15.9 6.5h2.1l-4.6 5.2 5.4 6.8h-4.2l-3.3-4.3-3.8 4.3H5.4l4.9-5.6-5.2-6.4h4.3l3 3.9 3.5-3.9Zm-.7 10.8h1.2L8.9 7.7H7.6l7.6 9.6Z"
              fill="#FFFFFF"
            />
          </svg>
        </span>
      );

    case "discord":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#5865F2" />
            <path
              d="M16.9 7.8a11.2 11.2 0 0 0-2.8-.9l-.4.8a10.4 10.4 0 0 0-3.4 0l-.4-.8a11.2 11.2 0 0 0-2.8.9c-1.8 2.6-2.2 5.2-2 7.7a11.5 11.5 0 0 0 3.5 1.8l.7-1.1c-.4-.2-.8-.4-1.2-.6l.3-.2c2.2 1 4.6 1 6.8 0l.3.2c-.4.2-.8.4-1.2.6l.7 1.1a11.5 11.5 0 0 0 3.5-1.8c.3-2.9-.5-5.5-1.6-7.7ZM9.7 14c-.7 0-1.2-.6-1.2-1.4 0-.8.5-1.4 1.2-1.4s1.2.6 1.2 1.4c0 .8-.5 1.4-1.2 1.4Zm4.6 0c-.7 0-1.2-.6-1.2-1.4 0-.8.5-1.4 1.2-1.4s1.2.6 1.2 1.4c0 .8-.5 1.4-1.2 1.4Z"
              fill="#FFFFFF"
            />
          </svg>
        </span>
      );

    case "openai":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#10A37F" />
            <circle cx="12" cy="12" r="5.2" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
            <path d="M12 6.8v10.4M7.5 9.4l9 5.2M16.5 9.4l-9 5.2" stroke="#FFFFFF" strokeWidth="1.4" />
          </svg>
        </span>
      );

    case "apple":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#1A1A1A" />
            <path
              d="M14.7 12.2c0-1.5 1.2-2.2 1.3-2.3-.7-1-1.8-1.2-2.2-1.2-.9-.1-1.8.6-2.3.6-.5 0-1.2-.5-2-.5-1 0-2 .6-2.5 1.5-1.1 1.9-.3 4.6.8 6.1.5.7 1.1 1.5 1.9 1.5.8 0 1.1-.5 2-.5s1.2.5 2 .5 1.3-.7 1.8-1.5c.6-.9.8-1.7.8-1.7 0 0-1.6-.6-1.6-2.5Zm-1.5-4.5c.4-.5.7-1.2.6-1.9-.6 0-1.3.4-1.7.9-.4.4-.7 1.1-.6 1.8.7.1 1.3-.3 1.7-.8Z"
              fill="#FFFFFF"
            />
          </svg>
        </span>
      );

    case "microsoft":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#F3F4F6" />
            <rect x="5.5" y="5.5" width="6" height="6" fill="#F25022" />
            <rect x="12.5" y="5.5" width="6" height="6" fill="#7FBA00" />
            <rect x="5.5" y="12.5" width="6" height="6" fill="#00A4EF" />
            <rect x="12.5" y="12.5" width="6" height="6" fill="#FFB900" />
          </svg>
        </span>
      );

    case "snapchat":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#FFFC00" />
            <path
              d="M12 6.2c-2.2 0-3.7 1.5-3.7 3.8v1.3c-.4.2-.8.3-1.2.4-.3.1-.3.5 0 .7.4.2.9.4 1.1.7-.3 1-1.1 1.8-2.2 2.2-.3.1-.3.5.1.6.7.2 1.4.3 1.8.5.2.4.5.8 1.2.8.8 0 1.4-.4 2.9-.4s2.1.4 2.9.4c.7 0 1-.4 1.2-.8.4-.2 1.1-.3 1.8-.5.4-.1.4-.5.1-.6-1.1-.4-1.9-1.2-2.2-2.2.2-.3.7-.5 1.1-.7.3-.2.3-.6 0-.7-.4-.1-.8-.2-1.2-.4V10c0-2.3-1.5-3.8-3.7-3.8Z"
              fill="#FFFFFF"
              stroke="#1A1A1A"
              strokeWidth="1.2"
            />
          </svg>
        </span>
      );

    case "paypal":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#003087" />
            <path
              d="M9.5 6.5h4.3c1.9 0 3.1 1 2.8 2.9-.3 2.1-1.7 3.3-3.8 3.3h-1.6l-.8 4.8H7.8l1.7-11Z"
              fill="#FFFFFF"
            />
            <path
              d="M11.6 9.5h3.2c1.4 0 2.3.7 2.1 2.2-.2 1.6-1.3 2.5-2.8 2.5h-1.3l-.6 3.3H10l1.6-8Z"
              fill="#009CDE"
              opacity="0.9"
            />
          </svg>
        </span>
      );

    case "amazon":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#232F3E" />
            <path
              d="M7 14.8c2.9 1.8 7 1.8 10 0"
              fill="none"
              stroke="#FF9900"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M15.4 13.7l2.1.7-.7 2"
              fill="none"
              stroke="#FF9900"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text
              x="12"
              y="12.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="8.5"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              a
            </text>
          </svg>
        </span>
      );

    case "uber":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#141416" />
            <text
              x="12"
              y="15.2"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="10"
              fontWeight="700"
              fontFamily="sans-serif"
            >
              U
            </text>
          </svg>
        </span>
      );

    case "tinder":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#FE3C72" />
            <path
              d="M12.7 6.2c.3 2-.7 3.1-1.5 3.6-.2-.8-.3-1.5-.3-1.5C9 9.5 8 11.4 8 13.4a4.2 4.2 0 1 0 8.4 0c0-3.2-2.1-5.8-3.7-7.2Z"
              fill="#FFFFFF"
            />
          </svg>
        </span>
      );

    case "netflix":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#141414" />
            <path d="M8.5 6h2.2l2.6 7.4V6h2.2v12h-2.2l-2.6-7.4V18H8.5V6Z" fill="#E50914" />
          </svg>
        </span>
      );

    case "viber":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#7360F2" />
            <path
              d="M9.4 7.5c.4 0 .8.4 1 .9l.5 1.3c.1.4 0 .8-.3 1l-.7.5c.5 1 1.4 1.9 2.4 2.4l.5-.7c.3-.3.7-.4 1-.3l1.3.5c.5.2.9.6.9 1v1c0 .7-.6 1.2-1.3 1.1-4.1-.4-7.4-3.7-7.8-7.8-.1-.7.4-1.3 1.1-1.3h1.4Z"
              fill="#FFFFFF"
            />
          </svg>
        </span>
      );

    case "linkedin":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#0A66C2" />
            <text
              x="12"
              y="15.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="10"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              in
            </text>
          </svg>
        </span>
      );

    case "spotify":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#1DB954" />
            <path d="M7 9.6c3.2-.9 6.8-.6 10 .9" stroke="#FFFFFF" strokeWidth="1.7" fill="none" strokeLinecap="round" />
            <path d="M7.8 12.6c2.6-.7 5.5-.5 8.1.7" stroke="#FFFFFF" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <path d="M8.6 15.4c2-.5 4.2-.3 6.2.5" stroke="#FFFFFF" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          </svg>
        </span>
      );

    case "yahoo":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#6001D2" />
            <text
              x="12"
              y="15.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="10"
              fontWeight="800"
              fontFamily="sans-serif"
            >
              y!
            </text>
          </svg>
        </span>
      );

    case "signal":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#3A76F0" />
            <circle cx="12" cy="11.5" r="5" fill="#FFFFFF" />
            <path d="M7.8 15.8 9 13.5l2 1.6-3.2.7Z" fill="#FFFFFF" />
          </svg>
        </span>
      );

    case "wechat":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#07C160" />
            <ellipse cx="10" cy="10.8" rx="4.5" ry="3.7" fill="#FFFFFF" />
            <ellipse cx="14.6" cy="13.8" rx="3.7" ry="3" fill="#E6F9EE" />
          </svg>
        </span>
      );

    case "steam":
      return (
        <span className={sizeClass} aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-full">
            <rect width="24" height="24" rx="6" fill="#1B2838" />
            <circle cx="14.5" cy="9.5" r="3" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
            <circle cx="9" cy="15" r="2.2" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
            <path d="M10.7 13.5 12.6 11.4" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </span>
      );

    default:
      return (
        <span
          aria-hidden="true"
          className={cn(
            sizeClass,
            "bg-butter text-charcoal dark:bg-primary/15 dark:text-primary text-[10px] font-bold tracking-tight"
          )}
        >
          {getServiceInitials(name, code)}
        </span>
      );
  }
}

// ---------------------------------------------------------------------------
// Country Flag Icons (Inline SVG — Crisp on Windows, macOS, iOS & Android)
// ---------------------------------------------------------------------------

const COUNTRY_NAME_TO_ISO: Record<string, string> = {
  nigeria: "NG",
  "united states": "US",
  usa: "US",
  "usa (virtual)": "US",
  "united states of america": "US",
  "united kingdom": "GB",
  uk: "GB",
  england: "GB",
  britain: "GB",
  canada: "CA",
  indonesia: "ID",
  india: "IN",
  kenya: "KE",
  "south africa": "ZA",
  ghana: "GH",
  germany: "DE",
  france: "FR",
  netherlands: "NL",
  holland: "NL",
  brazil: "BR",
  philippines: "PH",
  turkey: "TR",
  russia: "RU",
  poland: "PL",
  spain: "ES",
  italy: "IT",
  australia: "AU",
  mexico: "MX",
  argentina: "AR",
  colombia: "CO",
  egypt: "EG",
  morocco: "MA",
  cameroon: "CM",
  tanzania: "TZ",
  uganda: "UG",
  vietnam: "VN",
  thailand: "TH",
  malaysia: "MY",
  pakistan: "PK",
  bangladesh: "BD",
  ukraine: "UA",
  sweden: "SE",
  romania: "RO",
  portugal: "PT",
  belgium: "BE",
  ireland: "IE",
  switzerland: "CH",
  austria: "AT",
  japan: "JP",
  "south korea": "KR",
  korea: "KR",
  china: "CN",
  "united arab emirates": "AE",
  uae: "AE",
  "saudi arabia": "SA",
  israel: "IL",
  czech: "CZ",
  "czech republic": "CZ",
  czechia: "CZ",
  hungary: "HU",
  greece: "GR",
  finland: "FI",
  norway: "NO",
  denmark: "DK",
  chile: "CL",
  peru: "PE",
  "new zealand": "NZ",
  singapore: "SG",
  "hong kong": "HK",
  estonia: "EE",
  latvia: "LV",
  lithuania: "LT",
  senegal: "SN",
  "ivory coast": "CI",
  "cote d'ivoire": "CI",
  ethiopia: "ET",
};

export function resolveCountryIso(name: string): string {
  const cleaned = (name || "").trim().toLowerCase();
  if (COUNTRY_NAME_TO_ISO[cleaned]) return COUNTRY_NAME_TO_ISO[cleaned];

  for (const [key, iso] of Object.entries(COUNTRY_NAME_TO_ISO)) {
    if (cleaned.startsWith(key) || cleaned.includes(key)) {
      return iso;
    }
  }

  const letters = cleaned.replace(/[^a-z]/g, "");
  return (letters.slice(0, 2) || "GL").toUpperCase();
}

function renderHorizontalTricolor(c1: string, c2: string, c3: string) {
  return (
    <svg viewBox="0 0 24 16" className="size-full">
      <rect width="24" height="5.34" y="0" fill={c1} />
      <rect width="24" height="5.34" y="5.33" fill={c2} />
      <rect width="24" height="5.34" y="10.66" fill={c3} />
    </svg>
  );
}

function renderVerticalTricolor(c1: string, c2: string, c3: string) {
  return (
    <svg viewBox="0 0 24 16" className="size-full">
      <rect width="8" height="16" x="0" fill={c1} />
      <rect width="8" height="16" x="8" fill={c2} />
      <rect width="8" height="16" x="16" fill={c3} />
    </svg>
  );
}

function renderBicolorHorizontal(c1: string, c2: string) {
  return (
    <svg viewBox="0 0 24 16" className="size-full">
      <rect width="24" height="8" y="0" fill={c1} />
      <rect width="24" height="8" y="8" fill={c2} />
    </svg>
  );
}

export function CountryFlagIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const iso = resolveCountryIso(name);
  const frameClass = cn(
    "inline-flex h-4 w-6 shrink-0 items-center justify-center overflow-hidden rounded-[3px] border border-black/10 dark:border-white/15",
    className
  );

  let svg: React.ReactNode = null;

  switch (iso) {
    case "NG":
      svg = renderVerticalTricolor("#008751", "#FFFFFF", "#008751");
      break;
    case "US":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect width="24" height="1.6" y="0" fill="#B22234" />
          <rect width="24" height="1.6" y="3.2" fill="#B22234" />
          <rect width="24" height="1.6" y="6.4" fill="#B22234" />
          <rect width="24" height="1.6" y="9.6" fill="#B22234" />
          <rect width="24" height="1.6" y="12.8" fill="#B22234" />
          <rect width="24" height="1.6" y="14.4" fill="#B22234" />
          <rect width="10.5" height="8.5" fill="#3C3B6E" />
          <circle cx="2.5" cy="2.2" r="0.65" fill="#FFFFFF" />
          <circle cx="5.2" cy="2.2" r="0.65" fill="#FFFFFF" />
          <circle cx="7.9" cy="2.2" r="0.65" fill="#FFFFFF" />
          <circle cx="3.8" cy="4.3" r="0.65" fill="#FFFFFF" />
          <circle cx="6.6" cy="4.3" r="0.65" fill="#FFFFFF" />
          <circle cx="2.5" cy="6.4" r="0.65" fill="#FFFFFF" />
          <circle cx="5.2" cy="6.4" r="0.65" fill="#FFFFFF" />
          <circle cx="7.9" cy="6.4" r="0.65" fill="#FFFFFF" />
        </svg>
      );
      break;
    case "GB":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#012169" />
          <path d="M0 0 L24 16 M24 0 L0 16" stroke="#FFFFFF" strokeWidth="3" />
          <path d="M0 0 L24 16 M24 0 L0 16" stroke="#C8102E" strokeWidth="1.4" />
          <path d="M12 0 V16 M0 8 H24" stroke="#FFFFFF" strokeWidth="4.6" />
          <path d="M12 0 V16 M0 8 H24" stroke="#C8102E" strokeWidth="2.6" />
        </svg>
      );
      break;
    case "CA":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="6" height="16" x="0" fill="#D80621" />
          <rect width="12" height="16" x="6" fill="#FFFFFF" />
          <rect width="6" height="16" x="18" fill="#D80621" />
          <path
            d="M12 3.6 13.1 6.5 15.2 6 14.3 8.2 15.7 9.4 13.4 9.8 13.7 11.4 12.4 10.9 12.4 12.8 11.6 12.8 11.6 10.9 10.3 11.4 10.6 9.8 8.3 9.4 9.7 8.2 8.8 6 10.9 6.5Z"
            fill="#D80621"
          />
        </svg>
      );
      break;
    case "ID":
      svg = renderBicolorHorizontal("#CE1126", "#FFFFFF");
      break;
    case "PL":
      svg = renderBicolorHorizontal("#FFFFFF", "#DC143C");
      break;
    case "UA":
      svg = renderBicolorHorizontal("#0057B7", "#FFD700");
      break;
    case "IN":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="5.34" y="0" fill="#FF9933" />
          <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
          <rect width="24" height="5.34" y="10.66" fill="#138808" />
          <circle cx="12" cy="8" r="1.9" fill="none" stroke="#000080" strokeWidth="0.9" />
        </svg>
      );
      break;
    case "KE":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="4.8" y="0" fill="#111111" />
          <rect width="24" height="0.9" y="4.8" fill="#FFFFFF" />
          <rect width="24" height="4.6" y="5.7" fill="#BB0000" />
          <rect width="24" height="0.9" y="10.3" fill="#FFFFFF" />
          <rect width="24" height="4.8" y="11.2" fill="#006600" />
          <ellipse cx="12" cy="8" rx="2.1" ry="3.4" fill="#BB0000" stroke="#FFFFFF" strokeWidth="0.6" />
        </svg>
      );
      break;
    case "ZA":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="8" y="0" fill="#E03C31" />
          <rect width="24" height="8" y="8" fill="#001489" />
          <path d="M0 0 L10.5 8 L0 16 Z" fill="#111111" />
          <path d="M0 1.4 L9 8 L0 14.6 M9 8 H24" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M0 2 L8.3 8 L0 14 M8.3 8 H24" fill="none" stroke="#007749" strokeWidth="2.1" />
          <path d="M0 3.4 L6.2 8 L0 12.6" fill="none" stroke="#FFB81C" strokeWidth="1" />
        </svg>
      );
      break;
    case "GH":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="5.34" y="0" fill="#CE1126" />
          <rect width="24" height="5.34" y="5.33" fill="#FCD116" />
          <rect width="24" height="5.34" y="10.66" fill="#006B3F" />
          <polygon points="12,5.9 12.6,7.6 14.4,7.6 12.9,8.7 13.5,10.3 12,9.3 10.5,10.3 11.1,8.7 9.6,7.6 11.4,7.6" fill="#111111" />
        </svg>
      );
      break;
    case "DE":
      svg = renderHorizontalTricolor("#111111", "#DD0000", "#FFCE00");
      break;
    case "FR":
      svg = renderVerticalTricolor("#0055A4", "#FFFFFF", "#EF4135");
      break;
    case "IT":
      svg = renderVerticalTricolor("#009246", "#FFFFFF", "#CE2B37");
      break;
    case "IE":
      svg = renderVerticalTricolor("#169B62", "#FFFFFF", "#FF883E");
      break;
    case "BE":
      svg = renderVerticalTricolor("#111111", "#FDDA24", "#EF3340");
      break;
    case "RO":
      svg = renderVerticalTricolor("#002B7F", "#FCD116", "#CE1126");
      break;
    case "CI":
      svg = renderVerticalTricolor("#F77F00", "#FFFFFF", "#009E60");
      break;
    case "NL":
      svg = renderHorizontalTricolor("#AE1C28", "#FFFFFF", "#21468B");
      break;
    case "RU":
      svg = renderHorizontalTricolor("#FFFFFF", "#0039A6", "#D52B1E");
      break;
    case "AT":
      svg = renderHorizontalTricolor("#ED2939", "#FFFFFF", "#ED2939");
      break;
    case "HU":
      svg = renderHorizontalTricolor("#CE2939", "#FFFFFF", "#477050");
      break;
    case "EE":
      svg = renderHorizontalTricolor("#0072CE", "#111111", "#FFFFFF");
      break;
    case "LT":
      svg = renderHorizontalTricolor("#FDB913", "#006A44", "#C1272D");
      break;
    case "LV":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#9E3039" />
          <rect width="24" height="3.2" y="6.4" fill="#FFFFFF" />
        </svg>
      );
      break;
    case "ES":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="4" y="0" fill="#AA151B" />
          <rect width="24" height="8" y="4" fill="#F1BF00" />
          <rect width="24" height="4" y="12" fill="#AA151B" />
        </svg>
      );
      break;
    case "BR":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#009B3A" />
          <polygon points="12,2 21.5,8 12,14 2.5,8" fill="#FFDF00" />
          <circle cx="12" cy="8" r="3.1" fill="#002776" />
        </svg>
      );
      break;
    case "PH":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="8" y="0" fill="#0038A8" />
          <rect width="24" height="8" y="8" fill="#CE1126" />
          <polygon points="0,0 10.5,8 0,16" fill="#FFFFFF" />
          <circle cx="3.8" cy="8" r="1.7" fill="#FCD116" />
        </svg>
      );
      break;
    case "TR":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#E30A17" />
          <circle cx="9.8" cy="8" r="3.6" fill="#FFFFFF" />
          <circle cx="10.8" cy="8" r="2.8" fill="#E30A17" />
          <circle cx="14.2" cy="8" r="1.1" fill="#FFFFFF" />
        </svg>
      );
      break;
    case "MX":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="8" height="16" x="0" fill="#006847" />
          <rect width="8" height="16" x="8" fill="#FFFFFF" />
          <rect width="8" height="16" x="16" fill="#CE1126" />
          <circle cx="12" cy="8" r="1.7" fill="#8B5A2B" />
        </svg>
      );
      break;
    case "AR":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="5.34" y="0" fill="#74ACDF" />
          <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
          <rect width="24" height="5.34" y="10.66" fill="#74ACDF" />
          <circle cx="12" cy="8" r="1.7" fill="#F6B40E" />
        </svg>
      );
      break;
    case "CO":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="8" y="0" fill="#FCD116" />
          <rect width="24" height="4" y="8" fill="#003893" />
          <rect width="24" height="4" y="12" fill="#CE1126" />
        </svg>
      );
      break;
    case "EG":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="5.34" y="0" fill="#CE1126" />
          <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
          <rect width="24" height="5.34" y="10.66" fill="#111111" />
          <circle cx="12" cy="8" r="1.3" fill="#C09300" />
        </svg>
      );
      break;
    case "MA":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#C1272D" />
          <polygon points="12,4.4 13.1,7.7 16.5,7.7 13.7,9.7 14.8,13 12,11 9.2,13 10.3,9.7 7.5,7.7 10.9,7.7" fill="none" stroke="#006233" strokeWidth="1.2" />
        </svg>
      );
      break;
    case "CM":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="8" height="16" x="0" fill="#007A5E" />
          <rect width="8" height="16" x="8" fill="#CE1126" />
          <rect width="8" height="16" x="16" fill="#FCD116" />
          <circle cx="12" cy="8" r="1.5" fill="#FCD116" />
        </svg>
      );
      break;
    case "SN":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="8" height="16" x="0" fill="#00853F" />
          <rect width="8" height="16" x="8" fill="#FDEF42" />
          <rect width="8" height="16" x="16" fill="#E31B23" />
          <circle cx="12" cy="8" r="1.5" fill="#00853F" />
        </svg>
      );
      break;
    case "VN":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#DA251D" />
          <polygon points="12,4 13.1,7.3 16.6,7.3 13.8,9.3 14.8,12.6 12,10.6 9.2,12.6 10.2,9.3 7.4,7.3 10.9,7.3" fill="#FFFF00" />
        </svg>
      );
      break;
    case "CN":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#DE2910" />
          <polygon points="5.5,3 6.2,5.1 8.4,5.1 6.6,6.4 7.3,8.5 5.5,7.2 3.7,8.5 4.4,6.4 2.6,5.1 4.8,5.1" fill="#FFDE00" />
        </svg>
      );
      break;
    case "JP":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#FFFFFF" />
          <circle cx="12" cy="8" r="4.2" fill="#BC002D" />
        </svg>
      );
      break;
    case "BD":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#006A4E" />
          <circle cx="10.8" cy="8" r="4.2" fill="#F42A41" />
        </svg>
      );
      break;
    case "PK":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="6" height="16" x="0" fill="#FFFFFF" />
          <rect width="18" height="16" x="6" fill="#01411C" />
          <circle cx="15" cy="8" r="3.4" fill="#FFFFFF" />
          <circle cx="16.2" cy="7.5" r="2.8" fill="#01411C" />
        </svg>
      );
      break;
    case "TH":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="2.7" y="0" fill="#A51931" />
          <rect width="24" height="2.7" y="2.7" fill="#FFFFFF" />
          <rect width="24" height="5.2" y="5.4" fill="#2D2A4A" />
          <rect width="24" height="2.7" y="10.6" fill="#FFFFFF" />
          <rect width="24" height="2.7" y="13.3" fill="#A51931" />
        </svg>
      );
      break;
    case "SE":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#006AA7" />
          <rect width="24" height="3.2" y="6.4" fill="#FECC00" />
          <rect width="3.2" height="16" x="7" fill="#FECC00" />
        </svg>
      );
      break;
    case "FI":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect width="24" height="3.4" y="6.3" fill="#003580" />
          <rect width="3.4" height="16" x="7" fill="#003580" />
        </svg>
      );
      break;
    case "DK":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#C60C30" />
          <rect width="24" height="2.8" y="6.6" fill="#FFFFFF" />
          <rect width="2.8" height="16" x="7.5" fill="#FFFFFF" />
        </svg>
      );
      break;
    case "NO":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#BA0C2F" />
          <rect width="24" height="4" y="6" fill="#FFFFFF" />
          <rect width="4" height="16" x="7" fill="#FFFFFF" />
          <rect width="24" height="2" y="7" fill="#00205B" />
          <rect width="2" height="16" x="8" fill="#00205B" />
        </svg>
      );
      break;
    case "CH":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#D52B1E" />
          <rect width="9" height="2.8" x="7.5" y="6.6" fill="#FFFFFF" />
          <rect width="2.8" height="9" x="10.6" y="3.5" fill="#FFFFFF" />
        </svg>
      );
      break;
    case "AE":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="5.34" y="0" fill="#00732F" />
          <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
          <rect width="24" height="5.34" y="10.66" fill="#111111" />
          <rect width="6.2" height="16" x="0" fill="#FF0000" />
        </svg>
      );
      break;
    case "SA":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#006C35" />
          <rect width="12" height="1.4" x="6" y="6.5" rx="0.7" fill="#FFFFFF" />
          <rect width="10" height="1" x="7" y="9.5" rx="0.5" fill="#FFFFFF" />
        </svg>
      );
      break;
    case "AU":
    case "NZ":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#00008B" />
          <rect width="11" height="8" fill="#012169" />
          <path d="M0 0 L11 8 M11 0 L0 8" stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M5.5 0 V8 M0 4 H11" stroke="#FFFFFF" strokeWidth="2.4" />
          <path d="M5.5 0 V8 M0 4 H11" stroke="#C8102E" strokeWidth="1.3" />
          <circle cx="17.5" cy="5" r="0.9" fill="#FFFFFF" />
          <circle cx="19.5" cy="8.5" r="0.9" fill="#FFFFFF" />
          <circle cx="16.5" cy="11.8" r="1" fill="#FFFFFF" />
        </svg>
      );
      break;
    case "PT":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="9.5" height="16" x="0" fill="#006600" />
          <rect width="14.5" height="16" x="9.5" fill="#FF0000" />
          <circle cx="9.5" cy="8" r="2.6" fill="#FFCC00" />
        </svg>
      );
      break;
    case "SG":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="8" y="0" fill="#EF3340" />
          <rect width="24" height="8" y="8" fill="#FFFFFF" />
          <circle cx="5.5" cy="4" r="2.2" fill="#FFFFFF" />
          <circle cx="6.3" cy="4" r="1.8" fill="#EF3340" />
        </svg>
      );
      break;
    case "KR":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#FFFFFF" />
          <circle cx="12" cy="8" r="3.6" fill="#CD2E3A" />
          <path d="M8.4 8a3.6 3.6 0 0 0 7.2 0" fill="#0047A0" />
        </svg>
      );
      break;
    case "CZ":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="8" y="0" fill="#FFFFFF" />
          <rect width="24" height="8" y="8" fill="#D7141A" />
          <polygon points="0,0 11,8 0,16" fill="#11457E" />
        </svg>
      );
      break;
    case "GR":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#0D5EAF" />
          <rect width="24" height="1.8" y="2" fill="#FFFFFF" />
          <rect width="24" height="1.8" y="5.6" fill="#FFFFFF" />
          <rect width="24" height="1.8" y="9.2" fill="#FFFFFF" />
          <rect width="24" height="1.8" y="12.8" fill="#FFFFFF" />
          <rect width="9" height="9" fill="#0D5EAF" />
          <rect width="9" height="1.8" y="3.6" fill="#FFFFFF" />
          <rect width="1.8" height="9" x="3.6" fill="#FFFFFF" />
        </svg>
      );
      break;
    case "IL":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect width="24" height="2.2" y="1.6" fill="#0038B8" />
          <rect width="24" height="2.2" y="12.2" fill="#0038B8" />
          <circle cx="12" cy="8" r="2.2" fill="none" stroke="#0038B8" strokeWidth="1" />
        </svg>
      );
      break;
    case "CL":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="8" y="0" fill="#FFFFFF" />
          <rect width="24" height="8" y="8" fill="#D52B1E" />
          <rect width="8.5" height="8" fill="#0039A6" />
          <circle cx="4.25" cy="4" r="1.4" fill="#FFFFFF" />
        </svg>
      );
      break;
    case "PE":
      svg = renderVerticalTricolor("#D91023", "#FFFFFF", "#D91023");
      break;
    case "MY":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect width="24" height="1.8" y="0" fill="#CC0001" />
          <rect width="24" height="1.8" y="3.6" fill="#CC0001" />
          <rect width="24" height="1.8" y="7.2" fill="#CC0001" />
          <rect width="24" height="1.8" y="10.8" fill="#CC0001" />
          <rect width="24" height="1.8" y="14.2" fill="#CC0001" />
          <rect width="11" height="9" fill="#010066" />
          <circle cx="4.8" cy="4.5" r="2.2" fill="#FFCC00" />
          <circle cx="5.6" cy="4.5" r="1.8" fill="#010066" />
        </svg>
      );
      break;
    case "TZ":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <polygon points="0,0 24,0 0,16" fill="#1EB53A" />
          <polygon points="24,0 24,16 0,16" fill="#00A3DD" />
          <path d="M0 16 L24 0" stroke="#FCD116" strokeWidth="4.2" />
          <path d="M0 16 L24 0" stroke="#111111" strokeWidth="2.6" />
        </svg>
      );
      break;
    case "UG":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="2.7" y="0" fill="#111111" />
          <rect width="24" height="2.7" y="2.7" fill="#FCDC04" />
          <rect width="24" height="2.7" y="5.4" fill="#D90000" />
          <rect width="24" height="2.7" y="8" fill="#111111" />
          <rect width="24" height="2.7" y="10.7" fill="#FCDC04" />
          <rect width="24" height="2.7" y="13.3" fill="#D90000" />
          <circle cx="12" cy="8" r="2.2" fill="#FFFFFF" />
        </svg>
      );
      break;
    case "ET":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="5.34" y="0" fill="#078930" />
          <rect width="24" height="5.34" y="5.33" fill="#FCDD09" />
          <rect width="24" height="5.34" y="10.66" fill="#DA121A" />
          <circle cx="12" cy="8" r="2.4" fill="#0F47AF" />
        </svg>
      );
      break;
    case "HK":
      svg = (
        <svg viewBox="0 0 24 16" className="size-full">
          <rect width="24" height="16" fill="#DE2910" />
          <circle cx="12" cy="8" r="2.8" fill="#FFFFFF" />
        </svg>
      );
      break;
    default:
      return (
        <span
          aria-hidden="true"
          className={cn(
            frameClass,
            "bg-muted text-muted-foreground text-[9px] font-bold tracking-tight"
          )}
        >
          {iso}
        </span>
      );
  }

  return (
    <span className={frameClass} aria-hidden="true">
      {svg}
    </span>
  );
}
