import type { InertiaLinkProps } from "@inertiajs/react";
import { clsx } from "clsx";
import type { ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps["href"]>): string {
    return typeof url === "string" ? url : url.url;
}

export function formatRupiah(amount: number): string {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(amount);
}

export function formatPriceRange(min?: number, max?: number, fallback = 0): string {
    const low = min ?? fallback;
    const high = max ?? low;

    if (low !== high) {
        return `${formatRupiah(low)} - ${formatRupiah(high)}`;
    }

    return formatRupiah(low);
}
