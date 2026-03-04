import Link from "next/link";
import {
  CATEGORY_LABELS,
  type LocationReviewCategory,
} from "@/lib/locationReviewTypes";

interface LocationCardProps {
  id: string;
  name: string;
  city: string | null;
  state: string | null;
  instructorCount: number;
  locationReviewCount?: number;
  categoryAverages?: Record<LocationReviewCategory, number | null>;
}

export default function LocationCard({
  id,
  name,
  city,
  state,
  instructorCount,
  categoryAverages,
}: LocationCardProps) {
  const activeCats = categoryAverages
    ? (
        Object.entries(categoryAverages) as [
          LocationReviewCategory,
          number | null,
        ][]
      ).filter(([, v]) => v !== null)
    : [];

  return (
    <Link href={`/location/${id}`}>
      <div className="border border-card-border rounded-xl p-5 hover:border-accent/40 transition-all bg-card-bg group">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold group-hover:underline underline-offset-2">
              {name}
            </h3>
            {(city || state) && (
              <p className="text-muted text-sm mt-0.5">
                {[city, state].filter(Boolean).join(", ")}
              </p>
            )}
            {/* Removed for sake of simplicity */}
            {/* {activeCats.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {activeCats.map(([cat, avg]) => (
                  <span
                    key={cat}
                    className="text-[10px] leading-none px-1.5 py-0.5 rounded-full bg-accent-light text-muted font-medium"
                  >
                    {CATEGORY_LABELS[cat]} <span className="text-warm">&#9733;</span>{avg!.toFixed(1)}
                  </span>
                ))}
              </div>
            )} */}
          </div>
          <div className="text-right">
            <span className="text-xs px-2.5 py-1 rounded-full bg-accent-light text-foreground font-medium">
              {instructorCount}{" "}
              {instructorCount === 1 ? "instructor" : "instructors"}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
