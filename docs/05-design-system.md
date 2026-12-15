# 05 — Design System

This document **supersedes** earlier design values (previous brand color, 10px radius, Google Sans, glow on CTAs, elevation tiers). Brand name: **Korak Digitals**.

## 1. Character
Fintech software: sleek, clean, classic, elegant, professional, spacious, consistent. This is an application dashboard, not a landing page. Borders define structure; shadows barely exist.

## 2. Tokens

### Typography
Plus Jakarta Sans (`next/font/google`), a single family. Weights limited to 400, 500, 600.

### Radius — Locked: 10px
One global value (`--radius: 10px`) for buttons, cards, inputs, tables, alerts, dropdowns, badges, modals. No second radius without a documented reason. No pill shapes.

### Color — bright accessible crimson & cool slate — Locked
| Token | Light value | Dark value | Use |
|-------|-------------|------------|-----|
| `primary` | `#C8102E` | `#E11D48` | Active nav, primary buttons, key actions, brand panels, wallet card |
| `primary-text` | `#C8102E` | `#FB7185` | High-contrast brand links & active accents (WCAG AA+) |
| `primary-foreground` | `#FFFFFF` | `#FFFFFF` | Text on primary |
| `background` | `#F4F6FA` | `#0B1120` | Cool blue-grey / deep navy-slate app canvas |
| `surface` / `card` | `#FFFFFF` | `#111827` | Crisp cards, inputs, panels, Topbar |
| `sidebar` | `#FFFFFF` | `#0F172A` | Crisp floating sidebar chrome |
| `border` | `#E2E8F0` | `#1E293B` | All section definition |
| `muted-foreground` | `#526075` | `#94A3B8` | Accessible secondary slate text |
| `foreground` | `#0F172A` | `#F1F5F9` | Deep navy / crisp cool white body text |

Status colors are separate from the brand and must stay clearly distinguishable from crimson:
| Level | Hue |
|-------|-----|
| Info | blue |
| Success | green |
| Warning | amber |
| Error / destructive | bright red, plus an always-visible text label |

Rules:
- Primary color appears only on: active navigation, primary buttons, important actions, charts, status indicators.
- Everything else is white, gray, or neutral.
- Dark mode is in scope: every token has a dark value; contrast is verified in both modes. Information is never conveyed by color alone.
- Implement as semantic CSS variables in `globals.css` (Tailwind v4). Components never use raw palette classes such as `red-500`.

### Shadows
Effectively none. At most a very subtle shadow on floating layers that must separate from the page (dropdowns, popovers, modals). No floating-card layouts.

### Borders
Thin (1px), neutral. Sections are separated by borders and spacing.

## 3. Forbidden
Glassmorphism · neumorphism · gradients · animated backgrounds · large pills · **icons or dots inside badges/pills** · heavy shadows · glow effects · excessive transitions.

Transitions: short and functional (hover, focus, open/close) only; honor `prefers-reduced-motion`.

## 4. Components
Build once, reuse everywhere, keep simple:
Button · Card · Badge · Alert · Modal · Dropdown · Table · Search bar · Filter panel · Form controls · Pagination · Breadcrumb · Toast · Empty state · Loading state · Error state · Confirm dialog.

- **Badge:** text only, 10px radius, no icon, no dot.
- **Alert levels:** Information, Success, Warning, Error. Icon allowed in alerts (it aids recognition), always with text.
- **Toasts:** a React toast library, used for transient feedback only; persistent problems use an inline Alert.
- **Buttons:** one primary per view. While processing: disabled with a spinner icon (Lucide `Loader2`) and text.
- **Destructive actions:** always behind a confirm dialog naming the consequence.

## 5. Layout
- **Sidebar:** collapsible, nested navigation, clear active state, permission-aware.
- **Top bar:** notifications, user menu, profile, logout.
- **Page container:** consistent max width, padding, page header (title, breadcrumb, primary action).
- **Dashboard grid:** consistent gap and card structure.
- Desktop is the primary target; tablet and mobile are supported without degrading desktop (sidebar collapses to an icon rail on desktop; mobile navigation uses a persistent bottom bar with an app-like Menu page (/menu) rather than modal drawers; tables scroll or reflow).

## 6. Icons
Lucide only, and only where they improve usability. No decorative icons.

## 7. Accessibility
Keyboard navigation everywhere, visible focus rings, WCAG AA contrast, semantic HTML, ARIA only where semantics are insufficient, labels on every control, focus moved to the first error on failed submit, focus returned after closing modals.

## 8. Secure-by-design UI
Sensitive values hidden by default with an explicit reveal; clear permission indicators; distinct warning/error/critical styling; no implementation details in messages; no stack traces; never reveal backend validation logic.
