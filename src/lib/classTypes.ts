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

export type TooHotReason = (typeof TOO_HOT_REASONS)[number];

export const TOO_HOT_REASON_LABELS: Record<TooHotReason, string> = {
  heat_set_too_high: "Heat set too high",
  poor_air_circulation: "Not enough air circulation",
  room_too_crowded: "Room was too crowded",
  humidity_too_high: "Humidity was too high",
  windows_doors_closed: "Windows/doors were closed",
  hvac_malfunction: "HVAC wasn't working properly",
};
