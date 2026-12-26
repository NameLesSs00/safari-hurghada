"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import { Link } from "@/src/i18n/navigation";
import { useTripsQuery } from "@/src/features/tours/api/get-trips";
import { TourCard } from "@/src/features/tours/components/tour-card";
import type { Trip } from "@/src/features/tours/types/trip";
import {
  HOME_TRIP_FILTER_KEYS,
  getHomeTripGroup,
  sortTripsForHome,
  type HomeTripGroupKey,
} from "@/src/features/tours/utils/sort-home-trips";

type FilterValue = "all" | Exclude<HomeTripGroupKey, "other">;

interface ToursSectionProps {
  initialTrips?: Trip[];
}

export function ToursSection({ initialTrips }: ToursSectionProps) {
  const t = useTranslations("Tours");
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");

  // Fetch all trips (pre-populated via SSR initialTrips for SEO & mobile speed)
  const { data: trips, isLoading } = useTripsQuery(
    { pageSize: 100, pageNumber: 1 },
    { initialData: initialTrips && initialTrips.length > 0 ? initialTrips : undefined },
  );

  const sortedTrips = useMemo(
    () => (trips ? sortTripsForHome(trips) : []),
    [trips],
  );

  const groupCounts = useMemo(() => {
    const counts: Record<HomeTripGroupKey, number> = {
      safari: 0,
      sea: 0,
      horse: 0,
      dolphin: 0,
      cairoLuxor: 0,
      other: 0,
    };
    for (const trip of sortedTrips) {
      counts[getHomeTripGroup(trip)] += 1;
    }
    return counts;
  }, [sortedTrips]);

  const visibleTrips = useMemo(() => {
    if (activeFilter === "all") return sortedTrips;
    return sortedTrips.filter((trip) => getHomeTripGroup(trip) === activeFilter);
  }, [sortedTrips, activeFilter]);

  const availableFilters = useMemo(
    () => HOME_TRIP_FILTER_KEYS.filter((key) => groupCounts[key] > 0),
    [groupCounts],
  );

  return (
    <section
      id="all-trips"
      className="relative overflow-hidden bg-white pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24"
    >
      {/* ─── Left Compass Illustration (Desktop only, lazy) ─── */}
      <div className="pointer-events-none absolute left-4 sm:left-6 lg:left-10 xl:left-14 top-8 sm:top-10 hidden select-none md:block md:w-[220px] lg:w-[300px] xl:w-[350px] z-0">
        <Image
          src="/tripsHome/compas.svg"
          alt=""
          width={400}
          height={140}
          unoptimized
          loading="lazy"
          className="h-auto w-full object-contain opacity-90"
        />
      </div>

      {/* ─── Right Pin Illustration (Desktop only, lazy) ─── */}
      <div className="pointer-events-none absolute right-4 sm:right-6 lg:right-10 xl:right-14 top-8 sm:top-10 hidden select-none md:block md:w-[220px] lg:w-[300px] xl:w-[350px] z-0">
        <Image
          src="/tripsHome/checkmark.svg"
          alt=""
          width={400}
          height={140}
          unoptimized
          loading="lazy"
          className="h-auto w-full object-contain opacity-90"
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-10">
        {/* Section Header */}
        <div className="mx-auto mb-8 sm:mb-10 flex max-w-[760px] flex-col items-center text-center">
          {/* Eyebrow */}
          <p className="text-xs sm:text-[13px] font-extrabold uppercase tracking-[0.14em] text-[#F36F21] mb-2">
            {t("eyebrow")}
          </p>

          {/* Title with 3 Outward-Fanning Spark Rays */}
          <h2 className="relative inline-block text-2xl sm:text-3xl lg:text-[40px] font-black tracking-tight text-[#1E232A] leading-tight">
            <span>{t("titlePrefix")} </span>
            <span className="relative inline-block text-[#1E232A]">
              {t("titleHighlight")}
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="absolute top-1 sm:top-1.5 -right-6 sm:-right-7 w-5 sm:w-6 h-5 sm:h-6 text-[#F36F21] stroke-current pointer-events-none"
                fill="none"
                strokeWidth="2.8"
                strokeLinecap="round"
              >
                <line x1="3" y1="12" x2="9" y2="2" />
                <line x1="6" y1="16" x2="18" y2="10" />
                <line x1="7" y1="21" x2="19" y2="20" />
              </svg>
            </span>
          </h2>

          {/* Subtitle */}
          <p className="mt-3 text-sm sm:text-base text-[#64748B] max-w-[540px]">
            {t("subtitle")}
          </p>
        </div>

        {/* Optional Category Filters (All trips visible by default) */}
        {!isLoading && sortedTrips.length > 0 && availableFilters.length > 0 && (
          <div
            role="tablist"
            aria-label={t("homeFilters.all")}
            className="mb-8 sm:mb-10 flex items-center gap-2 sm:gap-2.5 overflow-x-auto pb-2 sm:pb-0 sm:flex-wrap sm:justify-center [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === "all"}
              onClick={() => setActiveFilter("all")}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer active:scale-95 ${
                activeFilter === "all"
                  ? "bg-[#F36F21] text-white shadow-sm shadow-orange-500/20"
                  : "bg-gray-50 text-[#1E232A] border border-gray-200 hover:border-[#F36F21] hover:text-[#F36F21]"
              }`}
            >
              <span>{t("homeFilters.all")}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] font-extrabold ${
                  activeFilter === "all"
                    ? "bg-white/20 text-white"
                    : "bg-gray-200/70 text-[#64748B]"
                }`}
              >
                {sortedTrips.length}
              </span>
            </button>

            {availableFilters.map((filterKey) => {
              const isSelected = activeFilter === filterKey;
              return (
                <button
                  key={filterKey}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(filterKey)}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer active:scale-95 ${
                    isSelected
                      ? "bg-[#F36F21] text-white shadow-sm shadow-orange-500/20"
                      : "bg-gray-50 text-[#1E232A] border border-gray-200 hover:border-[#F36F21] hover:text-[#F36F21]"
                  }`}
                >
                  <span>{t(`homeFilters.${filterKey}`)}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-extrabold ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-gray-200/70 text-[#64748B]"
                    }`}
                  >
                    {groupCounts[filterKey]}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Loading State Skeleton */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-[430px] rounded-[24px] bg-gray-50 border border-gray-100 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* All Trips Ordered Grid (1 column vertical stack on mobile, 2 on tablet, 3 on desktop) */}
        {!isLoading && visibleTrips.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {visibleTrips.map((trip) => (
              <div key={trip.id} className="flex">
                <TourCard trip={trip} />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && visibleTrips.length === 0 && (
          <div className="py-16 text-center text-[#64748B]">
            <p className="text-base">{t("noTours")}</p>
          </div>
        )}

        {/* View All Trips CTA */}
        <div className="mt-12 sm:mt-14 flex justify-center">
          <Link
            href="/trips"
            className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-7 py-3 text-sm font-bold text-[#1E232A] shadow-sm transition-all hover:border-[#F36F21] hover:text-[#F36F21] hover:shadow-md active:scale-95"
          >
            <span>{t("viewMore")}</span>
            <span className="text-base leading-none">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
