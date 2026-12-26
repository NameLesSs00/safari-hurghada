import type { Trip } from "@/src/features/tours/types/trip";

export type HomeTripGroupKey =
  | "safari"
  | "sea"
  | "horse"
  | "dolphin"
  | "cairoLuxor"
  | "other";

export const HOME_TRIP_GROUP_ORDER: readonly HomeTripGroupKey[] = [
  "safari",
  "sea",
  "horse",
  "dolphin",
  "cairoLuxor",
  "other",
] as const;

export const HOME_TRIP_FILTER_KEYS: readonly Exclude<HomeTripGroupKey, "other">[] = [
  "safari",
  "sea",
  "horse",
  "dolphin",
  "cairoLuxor",
] as const;

const GROUP_RANK: Record<HomeTripGroupKey, number> = {
  safari: 1,
  sea: 2,
  horse: 3,
  dolphin: 4,
  cairoLuxor: 5,
  other: 6,
};

/**
 * Classifies a trip into one of the 5 ordered homepage groups:
 * 1. Safari, Quad & Buggy
 * 2. Sea, Islands, Diving & Marine Activities
 * 3. Horse Riding
 * 4. Dolphin Trips
 * 5. Cairo & Luxor
 */
export function getHomeTripGroup(trip: Trip): HomeTripGroupKey {
  const typeText = (trip.tripTypeName || "").toLowerCase();
  const nameText = (trip.name || "").toLowerCase();
  const destText = (trip.destinationInfo?.name || trip.destination || "").toLowerCase();
  const combined = `${typeText} ${nameText} ${destText}`;

  // 4. Dolphin trips (checked before Sea so "Dolphin House Snorkeling" lands in Dolphin)
  if (/dolphin|delfin|dauphin/.test(combined)) {
    return "dolphin";
  }

  // 3. Horse riding (checked before Safari so "Beach Quad & Horseback Riding" with Horse riding type lands in Horse)
  if (/horse|horseback|pferd|reiten|cheval|équitation|equitation|konn|jazda konna/.test(typeText) ||
      (/horse|horseback|pferd|cheval|jazda konna/.test(nameText) && !/safari/.test(typeText))) {
    return "horse";
  }

  // 5. Cairo & Luxor / Culture excursions
  if (
    /culture|kultur|kultura/.test(typeText) ||
    /cairo|kairo|caire|kair|luxor|luksor|giza|gizeh|pyramid|karnak|valley of the kings/.test(combined)
  ) {
    return "cairoLuxor";
  }

  // 1. Safari, Quad & Buggy
  if (/safari|quad|buggy|atv|desert|wüste|désert|pustyn/.test(typeText) ||
      /safari|quad|buggy|atv/.test(nameText)) {
    return "safari";
  }

  // 2. Sea, Islands, Diving & Marine Activities
  if (
    /snork|island|insel|île|wysp|diving|tauch|plong|nurkow|water sport|watersport|parasail|yacht|boat|boot|bateau|submarine|sea scope|seascope|red sea|cruise/.test(
      combined,
    )
  ) {
    return "sea";
  }

  return "other";
}

export function sortTripsForHome(trips: Trip[]): Trip[] {
  return trips
    .map((trip, index) => ({
      trip,
      index,
      rank: GROUP_RANK[getHomeTripGroup(trip)],
    }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map((entry) => entry.trip);
}
