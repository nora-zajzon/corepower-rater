export const FITNESS_TYPES = [
  "yoga",
  "strength",
  "bodybuilding",
  "swimming",
  "pilates",
  "cycling",
  "hiit",
  "boxing",
  "dance",
  "crossfit",
  "other",
] as const;

export type FitnessType = (typeof FITNESS_TYPES)[number];

export const FITNESS_TYPE_LABELS: Record<FitnessType, string> = {
  yoga: "Yoga",
  strength: "Strength Training",
  bodybuilding: "Bodybuilding",
  swimming: "Swimming",
  pilates: "Pilates",
  cycling: "Cycling / Spin",
  hiit: "HIIT",
  boxing: "Boxing / Kickboxing",
  dance: "Dance",
  crossfit: "CrossFit",
  other: "Other",
};

export const HEAT_RATINGS = [
  "not_hot_enough",
  "less_hot_than_usual",
  "perfect_heat",
  "slightly_too_hot",
  "way_too_hot",
] as const;

export const HEAT_RATING_LABELS: Record<(typeof HEAT_RATINGS)[number], string> = {
  not_hot_enough: "Not hot enough",
  less_hot_than_usual: "Less hot than usual",
  perfect_heat: "Perfect heat",
  slightly_too_hot: "Slightly too hot",
  way_too_hot: "Way too hot",
};

export const POOL_TYPES = ["indoor", "outdoor", "open_water"] as const;

export const POOL_TYPE_LABELS: Record<(typeof POOL_TYPES)[number], string> = {
  indoor: "Indoor pool",
  outdoor: "Outdoor pool",
  open_water: "Open water",
};

export const EXPERIENCE_LEVELS = [
  "beginner_friendly",
  "intermediate",
  "advanced",
  "all_levels",
] as const;

export const EXPERIENCE_LEVEL_LABELS: Record<
  (typeof EXPERIENCE_LEVELS)[number],
  string
> = {
  beginner_friendly: "Beginner friendly",
  intermediate: "Intermediate",
  advanced: "Advanced",
  all_levels: "All levels",
};

// Yoga-specific
export interface YogaSpecific {
  heated: boolean;
  heatRating?: string;
}

// Swimming-specific
export interface SwimmingSpecific {
  poolType: string;
}

// Strength/Bodybuilding-specific
export interface StrengthSpecific {
  experienceLevel: string;
}

export type TypeSpecificData = YogaSpecific | SwimmingSpecific | StrengthSpecific | null;
