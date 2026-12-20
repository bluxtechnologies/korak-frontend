"use client";

import * as React from "react";
import type { KorakServiceCode } from "@/lib/api/types";
import {
  fetchServiceStatus,
  parseServiceUnavailableError,
  type ParsedServiceUnavailable,
} from "./api";

export interface UseServiceAvailabilityResult {
  isUnavailable: boolean;
  isRetrying: boolean;
  unavailableInfo: ParsedServiceUnavailable | null;
  checkAvailability: () => Promise<void>;
  handleApiError: (error: unknown) => boolean;
}

/**
 * Checks service availability via `GET /api/v1/services/{code}` and handles
 * 503 `service_unavailable` responses from downstream service endpoints.
 */
export function useServiceAvailability(
  serviceCode: KorakServiceCode | string,
  defaults?: { headline?: string; message?: string }
): UseServiceAvailabilityResult {
  const [unavailableInfo, setUnavailableInfo] =
    React.useState<ParsedServiceUnavailable | null>(null);
  const [isRetrying, setIsRetrying] = React.useState(false);

  const checkAvailability = React.useCallback(async () => {
    setIsRetrying(true);
    try {
      const status = await fetchServiceStatus(serviceCode);
      if (status && status.is_active === false) {
        setUnavailableInfo({
          headline:
            status.unavailable_headline ||
            defaults?.headline ||
            "Service Unavailable",
          message:
            status.maintenance_message ||
            defaults?.message ||
            "This service is currently undergoing scheduled maintenance. Please check back shortly.",
          serviceCode: status.code,
          serviceName: status.name,
        });
      } else if (status && status.is_active === true) {
        setUnavailableInfo(null);
      }
    } finally {
      setIsRetrying(false);
    }
  }, [serviceCode, defaults?.headline, defaults?.message]);

  React.useEffect(() => {
    let ignore = false;
    fetchServiceStatus(serviceCode).then((status) => {
      if (ignore || !status) return;
      if (status.is_active === false) {
        setUnavailableInfo({
          headline:
            status.unavailable_headline ||
            defaults?.headline ||
            "Service Unavailable",
          message:
            status.maintenance_message ||
            defaults?.message ||
            "This service is currently undergoing scheduled maintenance. Please check back shortly.",
          serviceCode: status.code,
          serviceName: status.name,
        });
      }
    });
    return () => {
      ignore = true;
    };
  }, [serviceCode, defaults?.headline, defaults?.message]);

  const handleApiError = React.useCallback(
    (error: unknown): boolean => {
      const parsed = parseServiceUnavailableError(
        error,
        defaults?.headline,
        defaults?.message
      );
      if (parsed) {
        setUnavailableInfo(parsed);
        return true;
      }
      return false;
    },
    [defaults?.headline, defaults?.message]
  );

  return {
    isUnavailable: unavailableInfo !== null,
    isRetrying,
    unavailableInfo,
    checkAvailability,
    handleApiError,
  };
}
