export const LOCATION_REVIEW_CATEGORIES = [
  "parking",
  "bathroom",
  "studio",
  "weights",
  "blocks",
  "mat",
  "towel",
] as const;

export type LocationReviewCategory =
  (typeof LOCATION_REVIEW_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<LocationReviewCategory, string> = {
  parking: "Parking",
  bathroom: "Bathroom",
  studio: "Studio",
  weights: "Weights",
  blocks: "Blocks",
  mat: "Mat Rental",
  towel: "Towel Rental",
};

export const PARKING_FIELDS = ["parkingRating"] as const;
export const BATHROOM_FIELDS = [
  "showerRating",
  "toiletRating",
  "changingAreaRating",
] as const;
export const STUDIO_FIELDS = ["flooringRating", "mirrorsRating"] as const;
export const WEIGHTS_FIELDS = [
  "weightsOrganization",
  "weightsQuality",
] as const;
export const BLOCKS_FIELDS = ["blocksCleanliness", "blocksQuality"] as const;
export const MAT_FIELDS = ["matQuality", "matCleanliness"] as const;
export const TOWEL_FIELDS = ["towelQuality", "towelCleanliness"] as const;

export const SUB_RATING_LABELS: Record<string, string> = {
  parkingRating: "Parking",
  showerRating: "Showers",
  toiletRating: "Toilets",
  changingAreaRating: "Changing Area",
  flooringRating: "Flooring",
  mirrorsRating: "Mirrors",
  weightsOrganization: "Organization",
  weightsQuality: "Quality",
  blocksCleanliness: "Cleanliness",
  blocksQuality: "Quality",
  matQuality: "Quality",
  matCleanliness: "Cleanliness",
  towelQuality: "Quality",
  towelCleanliness: "Cleanliness",
};

export const REQUIRED_RATING_FIELDS = [
  "parkingRating",
  "showerRating",
  "toiletRating",
  "changingAreaRating",
  "flooringRating",
  "mirrorsRating",
  "weightsOrganization",
  "weightsQuality",
  "blocksCleanliness",
  "blocksQuality",
] as const;

export const OPTIONAL_MAT_FIELDS = [
  "matQuality",
  "matCleanliness",
] as const;

export const OPTIONAL_TOWEL_FIELDS = [
  "towelQuality",
  "towelCleanliness",
] as const;

export const RATING_MIN = 1;
export const RATING_MAX = 5;

const CATEGORY_FIELD_MAP: Record<
  LocationReviewCategory,
  readonly string[]
> = {
  parking: PARKING_FIELDS,
  bathroom: BATHROOM_FIELDS,
  studio: STUDIO_FIELDS,
  weights: WEIGHTS_FIELDS,
  blocks: BLOCKS_FIELDS,
  mat: MAT_FIELDS,
  towel: TOWEL_FIELDS,
};

export function categoryAverage(
  review: Record<string, unknown>,
  category: LocationReviewCategory
): number | null {
  const fields = CATEGORY_FIELD_MAP[category];
  const values = fields
    .map((f) => review[f])
    .filter((v): v is number => typeof v === "number");

  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function aggregateCategoryAverages(
  reviews: Record<string, unknown>[]
): Record<LocationReviewCategory, number | null> {
  const result = {} as Record<LocationReviewCategory, number | null>;

  for (const cat of LOCATION_REVIEW_CATEGORIES) {
    const perReview = reviews
      .map((r) => categoryAverage(r, cat))
      .filter((v): v is number => v !== null);

    result[cat] =
      perReview.length > 0
        ? Math.round(
            (perReview.reduce((a, b) => a + b, 0) / perReview.length) * 10
          ) / 10
        : null;
  }

  return result;
}
