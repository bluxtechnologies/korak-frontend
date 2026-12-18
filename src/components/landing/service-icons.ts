import { Gift, MessageSquareText, Shield, Smartphone, type LucideIcon } from "lucide-react";
import type { ServiceItem } from "@/config/guest-content";

export const SERVICE_ICONS: Record<ServiceItem["iconName"], LucideIcon> = {
  Smartphone,
  MessageSquareText,
  Gift,
  Shield,
};
