import { sendGTMEvent } from "@next/third-parties/google";

import type { BookingResponseData } from "@/src/features/checkout/api/create-booking";
import type { Trip } from "@/src/features/tours/types/trip";
import type { CartItem } from "@/src/store/use-cart-store";

export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() || "";
export const CONSENT_STORAGE_KEY = "safari_hurghada_consent_v1";
export const CONSENT_STORAGE_VERSION = 1;
export const CONSENT_MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000;

export type ConsentStatus = "granted" | "denied";

interface StoredConsent {
  version: typeof CONSENT_STORAGE_VERSION;
  status: ConsentStatus;
  expiresAt: number;
}

export interface GtmEcommerceItem {
  item_id: string;
  item_name: string;
  item_category?: string;
  item_variant?: string;
  price: number;
  quantity: number;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function normalizeCurrency(currencyName?: string): string {
  if (!currencyName) return "EUR";
  const upper = currencyName.trim().toUpperCase();
  if (upper === "€" || upper === "EURO" || upper === "EUR") return "EUR";
  if (upper === "$" || upper === "USD") return "USD";
  if (upper === "£" || upper === "GBP") return "GBP";
  if (upper === "EGP") return "EGP";
  return upper.length === 3 ? upper : "EUR";
}

function pushDataLayer(payload: Record<string, unknown>): void {
  if (!isBrowser() || !GTM_ID) return;
  try {
    sendGTMEvent(payload);
  } catch {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(payload);
  }
}

function pushEcommerceEvent(
  event: string,
  ecommerce: Record<string, unknown>,
  extra?: Record<string, unknown>,
): void {
  if (!isBrowser() || !GTM_ID) return;
  // Clear previous ecommerce object per GA4/GTM recommendation
  pushDataLayer({ ecommerce: null });
  pushDataLayer({
    event,
    ecommerce,
    ...extra,
  });
}

function cartItemToGtmItem(item: CartItem): GtmEcommerceItem {
  const totalGuests = Math.max(1, item.adultCount + item.childCount);
  const itemTotal =
    item.adultCount * item.trip.adultPrice +
    item.childCount * item.trip.childPrice;
  const unitPrice = Number((itemTotal / totalGuests).toFixed(2));

  return {
    item_id: String(item.trip.id),
    item_name: item.trip.name,
    item_category:
      item.trip.tripTypeName ||
      item.trip.destinationInfo?.name ||
      item.trip.destination ||
      "Excursions",
    item_variant: item.date,
    price: unitPrice,
    quantity: totalGuests,
  };
}

export function getConsentInitScript(): string {
  return `
window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
window.gtag = window.gtag || gtag;
(function() {
  var saved = null;
  try {
    saved = window.localStorage.getItem(${JSON.stringify(CONSENT_STORAGE_KEY)});
  } catch (e) {}
  var state = "denied";
  if (saved) {
    try {
      var parsed = JSON.parse(saved);
      if (
        parsed &&
        parsed.version === ${CONSENT_STORAGE_VERSION} &&
        (parsed.status === "granted" || parsed.status === "denied") &&
        typeof parsed.expiresAt === "number" &&
        parsed.expiresAt > Date.now()
      ) {
        state = parsed.status;
      }
    } catch (e) {
      if (saved === "granted") state = "granted";
    }
  }
  gtag("consent", "default", {
    ad_storage: state,
    analytics_storage: state,
    ad_user_data: state,
    ad_personalization: state,
    functionality_storage: "granted",
    security_storage: "granted",
    wait_for_update: 500
  });
  gtag("set", "ads_data_redaction", state === "denied");
})();
`.trim();
}

export function updateGtmConsent(status: ConsentStatus): void {
  if (!isBrowser()) return;

  try {
    const storedConsent: StoredConsent = {
      version: CONSENT_STORAGE_VERSION,
      status,
      expiresAt: Date.now() + CONSENT_MAX_AGE_MS,
    };
    window.localStorage.setItem(
      CONSENT_STORAGE_KEY,
      JSON.stringify(storedConsent),
    );
  } catch {
    // Ignore storage quota / privacy mode errors
  }

  window.dataLayer = window.dataLayer || [];
  const gtag =
    window.gtag ||
    function (...args: unknown[]) {
      window.dataLayer?.push(args as unknown as Record<string, unknown>);
    };

  gtag("consent", "update", {
    ad_storage: status,
    analytics_storage: status,
    ad_user_data: status,
    ad_personalization: status,
  });

  pushDataLayer({
    event: "consent_update",
    consent_status: status,
  });
}

export function getStoredConsent(): ConsentStatus | null {
  if (!isBrowser()) return null;
  try {
    const value = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!value) return null;

    try {
      const stored = JSON.parse(value) as Partial<StoredConsent>;
      if (
        stored.version === CONSENT_STORAGE_VERSION &&
        (stored.status === "granted" || stored.status === "denied") &&
        typeof stored.expiresAt === "number"
      ) {
        if (stored.expiresAt > Date.now()) {
          return stored.status;
        }
        window.localStorage.removeItem(CONSENT_STORAGE_KEY);
        return null;
      }
    } catch {
      // Treat malformed or legacy values as no consent choice.
    }

    window.localStorage.removeItem(CONSENT_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
  return null;
}

export function trackPageView(params: {
  path: string;
  locale: string;
  title?: string;
}): void {
  if (!isBrowser() || !GTM_ID) return;

  pushDataLayer({
    event: "page_view",
    page_path: params.path,
    page_location: window.location.href,
    page_title: params.title ?? document.title,
    locale: params.locale,
  });
}

export function trackViewItem(trip: Trip, locale: string): void {
  const currency = normalizeCurrency(trip.currencyName);
  pushEcommerceEvent(
    "view_item",
    {
      currency,
      value: trip.adultPrice,
      items: [
        {
          item_id: String(trip.id),
          item_name: trip.name,
          item_category:
            trip.tripTypeName ||
            trip.destinationInfo?.name ||
            trip.destination ||
            "Excursions",
          price: trip.adultPrice,
          quantity: 1,
        },
      ],
    },
    { locale },
  );
}

export function trackAddToCart(item: CartItem, locale: string): void {
  const currency = normalizeCurrency(item.trip.currencyName);
  const value = Number(
    (
      item.adultCount * item.trip.adultPrice +
      item.childCount * item.trip.childPrice
    ).toFixed(2),
  );

  pushEcommerceEvent(
    "add_to_cart",
    {
      currency,
      value,
      items: [cartItemToGtmItem(item)],
    },
    {
      locale,
      trip_date: item.date,
      adult_count: item.adultCount,
      child_count: item.childCount,
    },
  );
}

export function trackRemoveFromCart(item: CartItem, locale: string): void {
  const currency = normalizeCurrency(item.trip.currencyName);
  const value = Number(
    (
      item.adultCount * item.trip.adultPrice +
      item.childCount * item.trip.childPrice
    ).toFixed(2),
  );

  pushEcommerceEvent(
    "remove_from_cart",
    {
      currency,
      value,
      items: [cartItemToGtmItem(item)],
    },
    { locale },
  );
}

export function trackBeginCheckout(items: CartItem[], locale: string): void {
  if (items.length === 0) return;

  const currency = normalizeCurrency(items[0]?.trip.currencyName);
  const value = Number(
    items
      .reduce(
        (sum, item) =>
          sum +
          item.adultCount * item.trip.adultPrice +
          item.childCount * item.trip.childPrice,
        0,
      )
      .toFixed(2),
  );

  pushEcommerceEvent(
    "begin_checkout",
    {
      currency,
      value,
      items: items.map(cartItemToGtmItem),
    },
    { locale },
  );
}

export function trackApplyPromo(params: {
  coupon: string;
  discountAmount: number;
  currencyName?: string;
  locale: string;
}): void {
  pushDataLayer({
    event: "apply_promo_code",
    coupon: params.coupon,
    discount_amount: params.discountAmount,
    currency: normalizeCurrency(params.currencyName),
    locale: params.locale,
  });
}

export function trackPurchase(params: {
  booking: BookingResponseData;
  coupon?: string | null;
  currencyName?: string;
  locale: string;
}): void {
  const { booking, coupon, currencyName, locale } = params;
  const currency = normalizeCurrency(currencyName);

  const items: GtmEcommerceItem[] = booking.tripsBookings.map((trip) => {
    const quantity = Math.max(1, trip.noAdult + trip.noChild);
    const unitPrice = Number((trip.subTotal / quantity).toFixed(2));
    return {
      item_id: String(trip.tripId),
      item_name: trip.title,
      item_variant: trip.leaveDate,
      price: unitPrice,
      quantity,
    };
  });

  pushEcommerceEvent(
    "purchase",
    {
      transaction_id: String(booking.id),
      currency,
      value: Number(booking.totalPrice.toFixed(2)),
      ...(coupon ? { coupon } : {}),
      items,
    },
    { locale },
  );
}

export function trackWhatsAppClick(params: {
  source: "floating_button" | "trip_booking_card" | "checkout_voucher";
  locale: string;
  tripId?: number;
  tripName?: string;
  bookingId?: number;
}): void {
  pushDataLayer({
    event: "whatsapp_click",
    click_source: params.source,
    locale: params.locale,
    ...(params.tripId !== undefined ? { trip_id: String(params.tripId) } : {}),
    ...(params.tripName ? { trip_name: params.tripName } : {}),
    ...(params.bookingId !== undefined
      ? { booking_id: String(params.bookingId) }
      : {}),
  });
}

export function trackContactSubmit(locale: string): void {
  pushDataLayer({
    event: "generate_lead",
    lead_type: "contact_whatsapp_form",
    locale,
  });
}
