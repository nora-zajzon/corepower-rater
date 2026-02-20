import Link from "next/link";

interface InstructorCardProps {
  id: string;
  name: string;
  gym: string;
  avgRating: number;
  reviewCount: number;
}

export default function InstructorCard({
  id,
  name,
  gym,
  avgRating,
  reviewCount,
}: InstructorCardProps) {
  return (
    <Link href={`/instructor/${id}`}>
      <div className="border border-card-border rounded-lg p-4 hover:shadow-md transition-shadow bg-card-bg">
        <h3 className="text-lg font-semibold">{name}</h3>
        <p className="text-muted text-sm">{gym}</p>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-accent font-bold text-lg">
            {avgRating > 0 ? avgRating.toFixed(1) : "N/A"}
          </span>
          <span className="text-accent">&#9733;</span>
          <span className="text-muted text-sm">
            ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
          </span>
        </div>
      </div>
    </Link>
  );
}
