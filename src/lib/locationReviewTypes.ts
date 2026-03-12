// --- Location review tags (replace old star-rating categories) ---

export const LOCATION_REVIEW_TAGS = [
  // Bathroom
  "clean_showers",
  "dirty_showers",
  "nice_changing_area",
  "cramped_changing_area",
  "soap_stocked",
  "no_soap",
  "amenities_stocked",
  "no_amenities",
  // Studio
  "good_flooring",
  "bad_flooring",
  "good_mirrors",
  "bad_mirrors",
  // Equipment
  "weights_organized",
  "weights_messy",
  "good_weight_quality",
  "poor_weight_quality",
  "good_blocks",
  "worn_blocks",
  // Rentals
  "good_mats",
  "worn_mats",
  "good_towels",
  "worn_towels",
] as const;

export type LocationReviewTag = (typeof LOCATION_REVIEW_TAGS)[number];

export const LOCATION_TAG_LABELS: Record<LocationReviewTag, string> = {
  clean_showers: "Clean Showers",
  dirty_showers: "Dirty Showers",
  nice_changing_area: "Nice Changing Area",
  cramped_changing_area: "Cramped Changing Area",
  soap_stocked: "Soap Stocked",
  no_soap: "No Soap",
  amenities_stocked: "Amenities Stocked",
  no_amenities: "No Amenities",
  good_flooring: "Good Flooring",
  bad_flooring: "Bad Flooring",
  good_mirrors: "Good Mirrors",
  bad_mirrors: "Bad Mirrors",
  weights_organized: "Weights Organized",
  weights_messy: "Weights Messy",
  good_weight_quality: "Good Weight Quality",
  poor_weight_quality: "Poor Weight Quality",
  good_blocks: "Good Blocks",
  worn_blocks: "Worn Blocks",
  good_mats: "Good Mats",
  worn_mats: "Worn Mats",
  good_towels: "Good Towels",
  worn_towels: "Worn Towels",
};

export const POSITIVE_LOCATION_TAGS: LocationReviewTag[] = [
  "clean_showers",
  "nice_changing_area",
  "soap_stocked",
  "amenities_stocked",
  "good_flooring",
  "good_mirrors",
  "weights_organized",
  "good_weight_quality",
  "good_blocks",
  "good_mats",
  "good_towels",
];

export const NEGATIVE_LOCATION_TAGS: LocationReviewTag[] = [
  "dirty_showers",
  "cramped_changing_area",
  "no_soap",
  "no_amenities",
  "bad_flooring",
  "bad_mirrors",
  "weights_messy",
  "poor_weight_quality",
  "worn_blocks",
  "worn_mats",
  "worn_towels",
];

export interface LocationTagGroup {
  label: string;
  positive: LocationReviewTag[];
  negative: LocationReviewTag[];
}

export const LOCATION_TAG_GROUPS: LocationTagGroup[] = [
  {
    label: "Bathroom",
    positive: ["clean_showers", "nice_changing_area", "soap_stocked", "amenities_stocked"],
    negative: ["dirty_showers", "cramped_changing_area", "no_soap", "no_amenities"],
  },
  {
    label: "Studio",
    positive: ["good_flooring", "good_mirrors"],
    negative: ["bad_flooring", "bad_mirrors"],
  },
  {
    label: "Equipment",
    positive: ["weights_organized", "good_weight_quality", "good_blocks"],
    negative: ["weights_messy", "poor_weight_quality", "worn_blocks"],
  },
  {
    label: "Rentals",
    positive: ["good_mats", "good_towels"],
    negative: ["worn_mats", "worn_towels"],
  },
];

export const RATING_MIN = 1;
export const RATING_MAX = 5;
