"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";

import { trackPageView } from "@/src/lib/gtm";

function GtmPageViewInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const lastTrackedPathRef = useRef<string | null>(null);

  useEffect(() => {
    const query = searchParams.toString();
    const fullPath = query ? `${pathname}?${query}` : pathname;

    if (lastTrackedPathRef.current === fullPath) {
      return;
    }

    lastTrackedPathRef.current = fullPath;

    // Defer slightly so Next.js metadata updates document.title on soft navigation
    const timer = window.setTimeout(() => {
      trackPageView({
        path: fullPath,
        locale,
        title: document.title,
      });
    }, 0);

    return () => window.clearTimeout(timer);
  }, [pathname, searchParams, locale]);

  return null;
}

export function GtmPageView() {
  return (
    <Suspense fallback={null}>
      <GtmPageViewInner />
    </Suspense>
  );
}
