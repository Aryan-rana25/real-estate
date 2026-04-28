import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number, type: "SALE" | "RENT" = "SALE") {
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
  return type === "RENT" ? `${formatted}/mo` : formatted;
}

export function formatArea(area: number) {
  return `${area.toLocaleString()} sq ft`;
}
