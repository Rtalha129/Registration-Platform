import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CustomField } from "@/types/models";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface FormattedFormResponse {
  key: string;
  label: string;
  value: string;
}

/**
 * Resolve stored JSONB form_data keys into readable question labels using the
 * event's custom_fields definition, preserving question order.
 */
export function formatFormResponses(
  formData: Record<string, any> | null | undefined,
  customFields: CustomField[] | null | undefined
): FormattedFormResponse[] {
  if (!formData || typeof formData !== "object") return [];

  const fields = Array.isArray(customFields) ? customFields : [];
  const labelMap = new Map<string, string>();
  const orderedKeys: string[] = [];

  for (const field of fields) {
    if (field?.id) {
      labelMap.set(field.id, field.label || field.id);
      if (field.id in formData) {
        orderedKeys.push(field.id);
      }
    }
  }

  for (const key of Object.keys(formData)) {
    if (!orderedKeys.includes(key)) {
      orderedKeys.push(key);
    }
  }

  const formatValue = (val: unknown): string => {
    if (typeof val === "boolean") return val ? "Yes" : "No";
    if (val === null || val === undefined || String(val).trim() === "") return "—";
    if (Array.isArray(val)) return val.map(String).join(", ");
    return String(val);
  };

  return orderedKeys.map((key) => ({
    key,
    label:
      labelMap.get(key) ||
      key
        .replace(/_[a-z0-9]{7,10}$/i, "")
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase()),
    value: formatValue(formData[key]),
  }));
}

/**
 * Format ticket price in cents to currency string.
 * e.g., 2500 -> "$25.00", 0 -> "Free"
 */
export function formatTicketPrice(cents: number, currency: string = "USD"): string {
  if (cents === 0) {
    return "Free";
  }

  const dollars = cents / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: dollars % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(dollars);
}

/**
 * Format ISO date string to readable format
 */
export function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  } catch {
    return dateString;
  }
}
