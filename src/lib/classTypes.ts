export const CLASS_TYPES = [
  "C1",
  "C2",
  "HPF",
  "YS",
  "CSX",
  "YS_C2",
  "CORE_RESTORE",
] as const;

export type ClassType = (typeof CLASS_TYPES)[number];

export const CLASS_TYPE_LABELS: Record<ClassType, string> = {
  C1: "CorePower Yoga 1 (C1)",
  C2: "CorePower Yoga 2 (C2)",
  HPF: "Hot Power Fusion (HPF)",
  YS: "Yoga Sculpt (YS)",
  CSX: "CorePower Sculpt Xtreme (CSX)",
  YS_C2: "Yoga Sculpt + C2 (YS + C2)",
  CORE_RESTORE: "Core Restore",
};

export const CLASS_TYPE_SHORT_LABELS: Record<ClassType, string> = {
  C1: "C1",
  C2: "C2",
  HPF: "HPF",
  YS: "YS",
  CSX: "CSX",
  YS_C2: "YS + C2",
  CORE_RESTORE: "Core Restore",
};

export const HEAT_SCALE_MIN = 1;
export const HEAT_SCALE_MAX = 5;

export const HEAT_SCALE_LABELS: Record<number, string> = {
  1: "Not Hot Enough",
  2: "Could Be Hotter",
  3: "Perfect",
  4: "A Bit Too Hot",
  5: "Way Too Hot",
};

export const TOO_HOT_THRESHOLD = 4;

export const TOO_HOT_REASONS = [
  "heat_set_too_high",
  "poor_air_circulation",
  "room_too_crowded",
  "humidity_too_high",
  "windows_doors_closed",
  "hvac_malfunction",
] as const;
// test
export type TooHotReason = (typeof TOO_HOT_REASONS)[number];

export const TOO_HOT_REASON_LABELS: Record<TooHotReason, string> = {
  heat_set_too_high: "Heat set too high",
  poor_air_circulation: "Not enough air circulation",
  room_too_crowded: "Room was too crowded",
  humidity_too_high: "Humidity was too high",
  windows_doors_closed: "Windows/doors were closed",
  hvac_malfunction: "HVAC wasn't working properly",
};

// Instructor review tags
export const REVIEW_TAGS = [
  "good_music",
  "bad_music",
  "music_too_loud",
  "focused_lower_body",
  "focused_upper_body",
  "focused_cardio",
  "focused_flexibility",
  "hands_on_adjustments",
  "repetitive_workouts",
  "great_energy",
  "good_pacing",
  "beginner_friendly",
  "challenging",
  "clear_instructions",
  "easy_to_follow",
  "confusing_instructions",
  "smooth_flow",
  "awkward_transitions",
  "creative_sequences",
  "focused_core",
  "good_workout",
  "too_fast",
  "too_slow",
  "too_easy",
  "too_hard",
  "calming_presence",
  "motivating",
  "offers_modifications",
] as const;

export type ReviewTag = (typeof REVIEW_TAGS)[number];

export const REVIEW_TAG_LABELS: Record<ReviewTag, string> = {
  good_music: "Good Music",
  bad_music: "Bad Music",
  music_too_loud: "Music Too Loud",
  focused_lower_body: "Focused on Lower Body",
  focused_upper_body: "Focused on Upper Body",
  focused_cardio: "Focused on Cardio",
  focused_flexibility: "Focused on Flexibility",
  hands_on_adjustments: "Hands-on Adjustments",
  repetitive_workouts: "Repetitive Workouts",
  great_energy: "Great Energy",
  good_pacing: "Good Pacing",
  beginner_friendly: "Beginner Friendly",
  challenging: "Challenging",
  clear_instructions: "Clear Instructions",
  easy_to_follow: "Easy to Follow",
  confusing_instructions: "Confusing Instructions",
  smooth_flow: "Smooth Flow",
  awkward_transitions: "Awkward Transitions",
  creative_sequences: "Creative Sequences",
  focused_core: "Focused on Core",
  good_workout: "Good Workout",
  too_fast: "Too Fast",
  too_slow: "Too Slow",
  too_easy: "Too Easy",
  too_hard: "Too Hard",
  calming_presence: "Calming Presence",
  motivating: "Motivating",
  offers_modifications: "Offers Modifications",
};

export const POSITIVE_TAGS: ReviewTag[] = [
  "good_music",
  "focused_lower_body",
  "focused_upper_body",
  "focused_cardio",
  "focused_flexibility",
  "hands_on_adjustments",
  "great_energy",
  "good_pacing",
  "beginner_friendly",
  "challenging",
  "clear_instructions",
  "easy_to_follow",
  "smooth_flow",
  "creative_sequences",
  "good_workout",
  "calming_presence",
  "motivating",
  "offers_modifications",
];

export const NEGATIVE_TAGS: ReviewTag[] = [
  "bad_music",
  "music_too_loud",
  "repetitive_workouts",
  "confusing_instructions",
  "awkward_transitions",
  "too_fast",
  "too_slow",
  "too_easy",
  "too_hard",
];
