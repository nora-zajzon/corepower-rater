import Link from "next/link";

interface InstructorCardProps {
  id: string;
  name: string;
  locations: string[];
  avgRating: number;
  reviewCount: number;
}

export default function InstructorCard({
  id,
  name,
  locations, 
  avgRating,
  reviewCount,
}: InstructorCardProps) {
  return (
    <Link href={`/instructor/${id}`}>
      <div className="border border-card-border rounded-xl p-5 hover:border-accent/40 transition-all bg-card-bg group">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold group-hover:underline underline-offset-2">
              {name}
            </h3>
            <p className="text-muted text-sm mt-0.5">{locations.join(", ")}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1">
              <span className="text-warm text-sm">&#9733;</span>
              <span className="font-semibold text-sm">
                {avgRating > 0 ? avgRating.toFixed(1) : "---"}
              </span>
            </div>
            <p className="text-xs text-muted mt-0.5">
              {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}
