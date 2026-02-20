import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import ReviewCard from "@/components/ReviewCard";
import ReviewForm from "@/components/ReviewForm";
import {
  FITNESS_TYPE_LABELS,
  HEAT_RATING_LABELS,
  type FitnessType,
  type YogaSpecific,
} from "@/lib/fitnessTypes";

export const dynamic = "force-dynamic";

export default async function InstructorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const instructor = await prisma.instructor.findUnique({
    where: { id },
    include: {
      reviews: {
        include: { user: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!instructor) notFound();

  const ratings = instructor.reviews.map((r) => r.rating);
  const avgRating =
    ratings.length > 0
      ? ratings.reduce((a, b) => a + b, 0) / ratings.length
      : 0;
  const distribution = [0, 0, 0, 0, 0];
  ratings.forEach((r) => distribution[r - 1]++);

  // Aggregate fitness type counts
  const typeCounts: Record<string, number> = {};
  instructor.reviews.forEach((r) => {
    typeCounts[r.fitnessType] = (typeCounts[r.fitnessType] || 0) + 1;
  });

  // Aggregate yoga heat ratings
  const yogaReviews = instructor.reviews.filter(
    (r) => r.fitnessType === "yoga" && r.typeSpecific
  );
  const heatRatingCounts: Record<string, number> = {};
  let heatedCount = 0;
  yogaReviews.forEach((r) => {
    const data = r.typeSpecific as unknown as YogaSpecific;
    if (data?.heated) {
      heatedCount++;
      if (data.heatRating) {
        heatRatingCounts[data.heatRating] =
          (heatRatingCounts[data.heatRating] || 0) + 1;
      }
    }
  });

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">{instructor.name}</h1>
        <p className="text-muted text-lg">{instructor.gym}</p>
        <p className="text-muted">{instructor.location}</p>
      </div>

      <div className="flex items-center gap-6">
        <div className="text-center">
          <div className="text-4xl font-bold text-accent">
            {avgRating > 0 ? avgRating.toFixed(1) : "N/A"}
          </div>
          <div className="text-sm text-muted">
            {ratings.length} {ratings.length === 1 ? "review" : "reviews"}
          </div>
        </div>
        <div className="flex-1 space-y-1">
          {[5, 4, 3, 2, 1].map((star) => (
            <div key={star} className="flex items-center gap-2 text-sm">
              <span className="w-3">{star}</span>
              <div className="flex-1 bg-card-border rounded-full h-2">
                <div
                  className="bg-accent h-2 rounded-full"
                  style={{
                    width:
                      ratings.length > 0
                        ? `${(distribution[star - 1] / ratings.length) * 100}%`
                        : "0%",
                  }}
                />
              </div>
              <span className="w-6 text-muted">{distribution[star - 1]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Fitness type breakdown */}
      {Object.keys(typeCounts).length > 0 && (
        <div className="border border-card-border rounded-lg p-4 bg-card-bg space-y-3">
          <h3 className="font-semibold">Class Types</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(typeCounts)
              .sort((a, b) => b[1] - a[1])
              .map(([type, count]) => (
                <span
                  key={type}
                  className="text-sm px-3 py-1 rounded-full bg-accent-light text-accent font-medium"
                >
                  {FITNESS_TYPE_LABELS[type as FitnessType] || type} ({count})
                </span>
              ))}
          </div>

          {/* Yoga heat summary */}
          {yogaReviews.length > 0 && heatedCount > 0 && (
            <div className="mt-2">
              <p className="text-sm text-muted mb-1">
                Heated yoga: {heatedCount} of {yogaReviews.length} reviews
              </p>
              {Object.keys(heatRatingCounts).length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {Object.entries(heatRatingCounts)
                    .sort((a, b) => b[1] - a[1])
                    .map(([rating, count]) => (
                      <span
                        key={rating}
                        className="text-xs px-2 py-1 rounded bg-card-border text-muted"
                      >
                        {HEAT_RATING_LABELS[
                          rating as keyof typeof HEAT_RATING_LABELS
                        ] || rating}{" "}
                        ({count})
                      </span>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <ReviewForm instructorId={instructor.id} />

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Reviews</h2>
        {instructor.reviews.length === 0 ? (
          <p className="text-muted">No reviews yet. Be the first!</p>
        ) : (
          instructor.reviews.map((review) => (
            <ReviewCard
              key={review.id}
              id={review.id}
              rating={review.rating}
              reviewText={review.reviewText}
              wouldRecommend={review.wouldRecommend}
              fitnessType={review.fitnessType}
              typeSpecific={review.typeSpecific as Record<string, unknown> | null}
              createdAt={review.createdAt.toISOString()}
              user={review.user}
            />
          ))
        )}
      </div>
    </div>
  );
}
