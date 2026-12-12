"use client";

import { useState, useSyncExternalStore } from "react";
import { Cookie, ShieldCheck } from "lucide-react";
import { useLocale } from "next-intl";

import {
  GTM_ID,
  getStoredConsent,
  updateGtmConsent,
  type ConsentStatus,
} from "@/src/lib/gtm";

interface BannerCopy {
  title: string;
  description: string;
  accept: string;
  reject: string;
}

const COPY_BY_LOCALE: Record<string, BannerCopy> = {
  en: {
    title: "We value your privacy",
    description:
      "We use cookies and analytics to improve your booking experience, measure site performance, and personalize tour offers.",
    accept: "Accept all",
    reject: "Essential only",
  },
  de: {
    title: "Wir schätzen Ihre Privatsphäre",
    description:
      "Wir verwenden Cookies und Analysen, um Ihr Buchungserlebnis zu verbessern, die Leistung zu messen und Tourangebote anzupassen.",
    accept: "Alle akzeptieren",
    reject: "Nur essenzielle",
  },
  fr: {
    title: "Nous respectons votre vie privée",
    description:
      "Nous utilisons des cookies et des outils d'analyse pour améliorer votre expérience de réservation et mesurer les performances du site.",
    accept: "Tout accepter",
    reject: "Essentiels uniquement",
  },
  pl: {
    title: "Szanujemy Twoją prywatność",
    description:
      "Używamy plików cookie i narzędzi analitycznych, aby ulepszyć proces rezerwacji, mierzyć wydajność strony i dopasowywać oferty wycieczek.",
    accept: "Akceptuj wszystkie",
    reject: "Tylko niezbędne",
  },
};

function subscribeNoop() {
  return () => {};
}

function getClientShouldShowBanner(): boolean {
  if (!GTM_ID) return false;
  return getStoredConsent() === null;
}

function getServerShouldShowBanner(): boolean {
  return false;
}

export function CookieConsentBanner() {
  const locale = useLocale();
  const [dismissed, setDismissed] = useState(false);
  const shouldShow = useSyncExternalStore(
    subscribeNoop,
    getClientShouldShowBanner,
    getServerShouldShowBanner,
  );

  if (!shouldShow || dismissed) return null;

  const copy = COPY_BY_LOCALE[locale] ?? COPY_BY_LOCALE.en;

  const handleChoice = (status: ConsentStatus) => {
    updateGtmConsent(status);
    setDismissed(true);
  };

  return (
    <aside
      role="dialog"
      aria-live="polite"
      aria-label={copy.title}
      className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-xl rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-[0_12px_40px_rgba(15,23,42,0.14)] backdrop-blur-md sm:bottom-6 sm:left-6 sm:right-auto sm:p-5"
    >
      <div className="flex items-start gap-3.5">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#F36F21]">
          <Cookie size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <h2 className="text-sm font-extrabold text-[#1E232A]">
              {copy.title}
            </h2>
            <ShieldCheck size={14} className="text-emerald-600 shrink-0" />
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {copy.description}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleChoice("granted")}
              className="rounded-xl bg-[#F36F21] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-orange-500/20 transition-all hover:bg-[#d95c12] active:scale-[0.98] cursor-pointer"
            >
              {copy.accept}
            </button>
            <button
              type="button"
              onClick={() => handleChoice("denied")}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition-all hover:bg-slate-100 active:scale-[0.98] cursor-pointer"
            >
              {copy.reject}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
