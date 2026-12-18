import * as React from "react";
import { cn } from "@/lib/utils";

interface IllustrationProps {
  className?: string;
}

/**
 * unDraw-inspired clean vector illustrations using KORAK #F5C400 golden yellow,
 * #FFF3B0 soft butter yellow, and charcoal/neutral structural elements.
 */
export function HeroWorkspaceIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 360 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-auto w-full", className)}
      aria-hidden="true"
    >
      {/* Subtle unDraw-style soft backdrop blob */}
      <path
        d="M52 178C36 130 62 66 122 46C182 26 264 38 302 92C340 146 312 224 252 242C192 260 68 226 52 178Z"
        fill="#FFF3B0"
        fillOpacity="0.16"
      />
      {/* Desk / Platform surface */}
      <rect x="44" y="216" width="272" height="10" rx="5" fill="#383838" />

      {/* Mobile device frame */}
      <rect
        x="126"
        y="44"
        width="108"
        height="172"
        rx="18"
        fill="#1A1A1A"
        stroke="#383838"
        strokeWidth="2.5"
      />
      <rect x="162" y="54" width="36" height="4" rx="2" fill="#383838" />

      {/* Active yellow balance header inside phone */}
      <rect x="138" y="72" width="84" height="50" rx="10" fill="#F5C400" />
      <rect x="148" y="84" width="32" height="5" rx="2.5" fill="#141416" fillOpacity="0.45" />
      <rect x="148" y="96" width="52" height="9" rx="4.5" fill="#141416" />

      {/* Quick service tiles inside phone */}
      <rect x="138" y="132" width="38" height="32" rx="8" fill="#2A2A2E" />
      <circle cx="157" cy="145" r="6" fill="#F5C400" />
      <rect x="146" y="155" width="22" height="3" rx="1.5" fill="#B5B5B5" />

      <rect x="184" y="132" width="38" height="32" rx="8" fill="#2A2A2E" />
      <circle cx="203" cy="145" r="6" fill="#FFF3B0" />
      <rect x="192" y="155" width="22" height="3" rx="1.5" fill="#B5B5B5" />

      {/* Recent row inside phone */}
      <rect x="138" y="172" width="84" height="28" rx="8" fill="#222222" />
      <circle cx="152" cy="186" r="6" fill="#F5C400" fillOpacity="0.85" />
      <rect x="164" y="181" width="34" height="4" rx="2" fill="#FFFFFF" fillOpacity="0.85" />
      <rect x="164" y="189" width="22" height="3" rx="1.5" fill="#B5B5B5" />

      {/* Floating minimalist verified card badge (right) */}
      <rect
        x="248"
        y="94"
        width="74"
        height="48"
        rx="12"
        fill="#222222"
        stroke="#F5C400"
        strokeOpacity="0.55"
        strokeWidth="1.5"
      />
      <circle cx="268" cy="118" r="9" fill="#F5C400" />
      <path
        d="M264.5 118L267 120.5L272 115.5"
        stroke="#141416"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="284" y="112" width="26" height="4" rx="2" fill="#FFFFFF" />
      <rect x="284" y="120" width="18" height="4" rx="2" fill="#B5B5B5" />

      {/* Character silhouette (unDraw flat geometric left) */}
      <circle cx="88" cy="126" r="14" fill="#F5C400" />
      <path
        d="M68 188C68 164 76 148 88 148C100 148 108 164 108 188V216H68V188Z"
        fill="#2A2A2E"
        stroke="#383838"
        strokeWidth="2"
      />
      <rect x="82" y="164" width="34" height="22" rx="5" fill="#F5C400" />
    </svg>
  );
}

export function EmptyWalletIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 180 132"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-auto w-36", className)}
      aria-hidden="true"
    >
      <ellipse cx="90" cy="116" rx="64" ry="8" fill="var(--muted)" />
      <path
        d="M34 62C34 38 56 20 92 20C128 20 148 40 148 64C148 88 128 106 90 106C52 106 34 86 34 62Z"
        fill="var(--butter)"
      />
      <rect
        x="48"
        y="36"
        width="84"
        height="58"
        rx="12"
        fill="var(--card)"
        stroke="var(--border-strong)"
        strokeWidth="2"
      />
      <rect x="60" y="48" width="34" height="6" rx="3" fill="var(--primary)" />
      <rect x="60" y="62" width="60" height="5" rx="2.5" fill="var(--muted)" />
      <rect x="60" y="73" width="42" height="5" rx="2.5" fill="var(--muted)" />
      <circle cx="128" cy="40" r="14" fill="#F5C400" />
      <path
        d="M123 40H133M128 35V45"
        stroke="#141416"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SupportDeskIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 220 156"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-auto w-44", className)}
      aria-hidden="true"
    >
      <path
        d="M28 96C24 60 54 24 112 24C170 24 198 58 192 98C186 134 150 140 108 140C66 140 32 132 28 96Z"
        fill="var(--butter)"
      />
      {/* Chat / Ticket card */}
      <rect
        x="52"
        y="38"
        width="116"
        height="76"
        rx="14"
        fill="var(--card)"
        stroke="var(--border-strong)"
        strokeWidth="2"
      />
      <circle cx="76" cy="64" r="10" fill="#F5C400" />
      <rect x="94" y="57" width="54" height="6" rx="3" fill="var(--foreground)" fillOpacity="0.85" />
      <rect x="94" y="69" width="38" height="5" rx="2.5" fill="var(--muted-foreground)" fillOpacity="0.4" />
      <rect x="66" y="88" width="88" height="12" rx="6" fill="var(--muted)" />
      {/* Accent reply pill */}
      <rect x="128" y="98" width="56" height="26" rx="10" fill="#1A1A1A" />
      <circle cx="144" cy="111" r="3" fill="#F5C400" />
      <circle cx="156" cy="111" r="3" fill="#F5C400" fillOpacity="0.7" />
      <circle cx="168" cy="111" r="3" fill="#F5C400" fillOpacity="0.4" />
    </svg>
  );
}

export function SecurityShieldIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 180 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-auto w-36", className)}
      aria-hidden="true"
    >
      <circle cx="90" cy="70" r="54" fill="var(--butter)" />
      <path
        d="M90 22L130 38V68C130 94 113 114 90 122C67 114 50 94 50 68V38L90 22Z"
        fill="#1A1A1A"
        stroke="#F5C400"
        strokeWidth="3"
      />
      <circle cx="90" cy="68" r="18" fill="#F5C400" />
      <path
        d="M82 68L87.5 73.5L98 63"
        stroke="#141416"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ConnectionLostIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 220 148"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-auto w-44", className)}
      aria-hidden="true"
    >
      <path
        d="M34 94C28 58 58 24 114 24C170 24 196 58 188 94C180 126 144 134 108 134C72 134 40 126 34 94Z"
        fill="var(--butter)"
      />
      {/* Signal arcs */}
      <path
        d="M74 56C94 40 126 40 146 56"
        stroke="#F5C400"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M88 70C100 60 120 60 132 70"
        stroke="#F5C400"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Disconnected node */}
      <rect
        x="74"
        y="80"
        width="72"
        height="42"
        rx="12"
        fill="#1A1A1A"
        stroke="#383838"
        strokeWidth="2"
      />
      <circle cx="110" cy="101" r="10" fill="#F5C400" />
      <path
        d="M106 97L114 105M114 97L106 105"
        stroke="#141416"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Disconnected cable slash */}
      <path
        d="M66 44L154 122"
        stroke="#EF4444"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SessionExpiredIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 180 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-auto w-36", className)}
      aria-hidden="true"
    >
      <circle cx="90" cy="70" r="54" fill="var(--butter)" />
      <circle
        cx="90"
        cy="70"
        r="36"
        fill="#1A1A1A"
        stroke="#F5C400"
        strokeWidth="3"
      />
      <path
        d="M90 50V72L104 80"
        stroke="#F5C400"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="90" cy="72" r="4" fill="#FFFFFF" />
    </svg>
  );
}

export function ForbiddenIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 180 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-auto w-36", className)}
      aria-hidden="true"
    >
      <circle cx="90" cy="70" r="54" fill="var(--butter)" />
      <rect
        x="58"
        y="62"
        width="64"
        height="50"
        rx="12"
        fill="#1A1A1A"
        stroke="#F5C400"
        strokeWidth="3"
      />
      <path
        d="M72 62V48C72 38.059 80.059 30 90 30C99.941 30 108 38.059 108 48V62"
        stroke="#1A1A1A"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle cx="90" cy="87" r="8" fill="#F5C400" />
    </svg>
  );
}

export function ErrorStateIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 180 132"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-auto w-36", className)}
      aria-hidden="true"
    >
      <path
        d="M32 70C32 42 56 22 90 22C124 22 148 42 148 70C148 98 124 114 90 114C56 114 32 98 32 70Z"
        fill="var(--butter)"
      />
      <path
        d="M90 30L132 102H48L90 30Z"
        fill="#1A1A1A"
        stroke="#F5C400"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M90 56V76"
        stroke="#F5C400"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="90" cy="87" r="3" fill="#F5C400" />
    </svg>
  );
}
