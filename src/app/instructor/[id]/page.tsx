import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import ReviewCard from "@/components/ReviewCard";
import ReviewForm from "@/components/ReviewForm";
import ReviewToggle from "@/components/ReviewToggle";
import PreferenceButton from "@/components/PreferenceButton";
import {
  CLASS_TYPE_SHORT_LABELS,
  HEAT_SCALE_LABELS,
  TOO_HOT_REASON_LABELS,
  type ClassType,
  type TooHotReason,
} from "@/lib/classTypes";

export const dynamic = "force-dynamic";

export default async function InstructorPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ location?: string }>;
}) {
  const { id } = await params;
  const { location: suggestedLocation } = await searchParams;

  const instructor = await prisma.instructor.findUnique({
    where: { id },
    include: {
      locations: { include: { location: true } },
      reviews: {
        include: { user: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!instructor) notFound();

  const session = await getServerSession(authOptions);
  let currentPreference: "favorite" | "dislike" | null = null;
  if (session?.user?.id) {
    const pref = await prisma.userPreference.findFirst({
      where: { userId: session.user.id, instructorId: id },
    });
    if (pref) currentPreference = pref.type as "favorite" | "dislike";
  }

  const ratings = instructor.reviews.map((r) => r.rating);
  const avgRating =
    ratings.length > 0
      ? ratings.reduce((a, b) => a + b, 0) / ratings.length
      : 0;
  const distribution = [0, 0, 0, 0, 0];
  ratings.forEach((r) => distribution[r - 1]++);

  const classTypeCounts: Record<string, number> = {};
  instructor.reviews.forEach((r) => {
    classTypeCounts[r.classType] = (classTypeCounts[r.classType] || 0) + 1;
  });

  const heatedReviews = instructor.reviews.filter((r) => r.isHeated);
  const heatRatings = heatedReviews
    .map((r) => r.heatRating)
    .filter((h): h is number => h !== null);
  const avgHeatRating =
    heatRatings.length > 0
      ? heatRatings.reduce((a, b) => a + b, 0) / heatRatings.length
      : null;

  const tooHotReasonCounts: Record<string, number> = {};
  heatedReviews.forEach((r) => {
    if (r.tooHotReason) {
      tooHotReasonCounts[r.tooHotReason] =
        (tooHotReasonCounts[r.tooHotReason] || 0) + 1;
    }
  });

  return (
    <div className="max-w-2xl mx-auto space-y-10">
      {/* Header */}
      <div className="space-y-1">
        <p className="text-xs font-medium text-muted uppercase tracking-widest">
          {instructor.locations.map((il, i) => (
            <span key={il.location.id}>
              {i > 0 && " · "}
              <Link
                href={`/location/${il.location.id}`}
                className="hover:text-foreground transition-colors underline underline-offset-2"
              >
                {il.location.name}
              </Link>
            </span>
          ))}
        </p>
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight">{instructor.name}</h1>
          <PreferenceButton instructorId={instructor.id} currentPreference={currentPreference} />
        </div>
      </div>

      {/* Rating Overview */}
      <div className="flex items-start gap-8">
        <div className="text-center shrink-0">
          <div className="text-5xl font-bold tracking-tight">
            {avgRating > 0 ? avgRating.toFixed(1) : "---"}
          </div>
          <div className="flex gap-0.5 text-warm text-sm justify-center mt-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className={star > Math.round(avgRating) ? "opacity-20" : ""}
              >
                &#9733;
              </span>
            ))}
          </div>
          <p className="text-xs text-muted mt-1">
            {ratings.length} {ratings.length === 1 ? "review" : "reviews"}
          </p>
        </div>
        <div className="flex-1 space-y-1.5 pt-1">
          {[5, 4, 3, 2, 1].map((star) => (
            <div key={star} className="flex items-center gap-2.5 text-sm">
              <span className="w-3 text-xs text-muted">{star}</span>
              <div className="flex-1 bg-accent-light rounded-full h-1.5">
                <div
                  className="bg-accent h-1.5 rounded-full transition-all"
                  style={{
                    width:
                      ratings.length > 0
                        ? `${(distribution[star - 1] / ratings.length) * 100}%`
                        : "0%",
                  }}
                />
              </div>
              <span className="w-4 text-xs text-muted text-right">
                {distribution[star - 1]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Class Types & Heat */}
      {Object.keys(classTypeCounts).length > 0 && (
        <div className="space-y-4">
          <h3 className="text-xs font-medium text-muted uppercase tracking-widest">
            Class Types
          </h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(classTypeCounts)
              .sort((a, b) => b[1] - a[1])
              .map(([type, count]) => (
                <span
                  key={type}
                  className="text-xs px-3 py-1.5 rounded-full bg-accent-light font-medium"
                >
                  {CLASS_TYPE_SHORT_LABELS[type as ClassType] || type}{" "}
                  <span className="text-muted">({count})</span>
                </span>
              ))}
          </div>

          {heatedReviews.length > 0 && (
            <div className="border border-card-border rounded-xl p-4 bg-card-bg space-y-2">
              <p className="text-sm">
                <span className="font-medium">
                  {heatedReviews.length} of {instructor.reviews.length}
                </span>{" "}
                <span className="text-muted">
                  reviews were heated classes
                  {avgHeatRating !== null && (
                    <>
                      {" / "}
                      avg heat:{" "}
                      <span className="text-foreground font-medium">
                        {HEAT_SCALE_LABELS[Math.round(avgHeatRating)] ||
                          avgHeatRating.toFixed(1)}
                      </span>
                    </>
                  )}
                </span>
              </p>
              {Object.keys(tooHotReasonCounts).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(tooHotReasonCounts)
                    .sort((a, b) => b[1] - a[1])
                    .map(([reason, count]) => (
                      <span
                        key={reason}
                        className="text-xs px-2.5 py-1 rounded-full bg-badge-red-bg text-badge-red-text"
                      >
                        {TOO_HOT_REASON_LABELS[reason as TooHotReason] ||
                          reason}{" "}
                        ({count})
                      </span>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Reviews */}
      <div className="space-y-4">
        <ReviewToggle
          heading={
            <h2 className="text-xs font-medium text-muted uppercase tracking-widest">
              Reviews ({instructor.reviews.length})
            </h2>
          }
        >
          <ReviewForm instructorId={instructor.id} suggestedLocation={suggestedLocation} />
        </ReviewToggle>
        {instructor.reviews.length === 0 ? (
          <p className="text-sm text-muted py-8 text-center">
            No reviews yet. Be the first!
          </p>
        ) : (
          <div className="space-y-3">
            {instructor.reviews.map((review) => (
              <ReviewCard
                key={review.id}
                id={review.id}
                rating={review.rating}
                reviewText={review.reviewText}
                classType={review.classType}
                isHeated={review.isHeated}
                heatRating={review.heatRating}
                tooHotReason={review.tooHotReason}
                isAnonymous={review.isAnonymous}
                createdAt={review.createdAt.toISOString()}
                user={review.user}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
