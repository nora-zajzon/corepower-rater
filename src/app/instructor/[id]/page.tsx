import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import ReviewForm from "@/components/ReviewForm";
import ReviewToggle from "@/components/ReviewToggle";
import ReviewFilterList from "@/components/ReviewFilterList";
import PreferenceButton from "@/components/PreferenceButton";
import {
  CLASS_TYPE_SHORT_LABELS,
  HEAT_SCALE_LABELS,
  TOO_HOT_REASON_LABELS,
  REVIEW_TAG_LABELS,
  POSITIVE_TAGS,
  type ClassType,
  type TooHotReason,
  type ReviewTag,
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

  const tagCounts: Record<string, number> = {};
  instructor.reviews.forEach((r) => {
    r.tags.forEach((tag) => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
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

      {/* Heat Summary */}
        {heatedReviews.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {avgHeatRating !== null && (() => {
              const t = Math.min(Math.max((avgHeatRating - 1) / 4, 0), 1);
              const seg = Math.min(Math.floor(t * 4), 3);
              const lt = t * 4 - seg;
              const lerp = (a: number, b: number, p: number) => Math.round(a + (b - a) * p);
              // dark: deep blue → muted blue → dark green → muted red → deep red
              const dk = [[30,64,175],[45,58,110],[22,101,52],[110,45,45],[153,27,27]];
              // light: blue → muted blue → green → muted red → red
              const lt2 = [[37,99,235],[80,110,180],[22,163,74],[195,90,90],[220,38,38]];
              const interp = (s: number[][]) => {
                const f = s[seg], to = s[seg + 1];
                return `rgb(${lerp(f[0],to[0],lt)},${lerp(f[1],to[1],lt)},${lerp(f[2],to[2],lt)})`;
              };
              const bg = `light-dark(${interp(lt2)},${interp(dk)})`;
              return (
                <span
                  className="text-xs px-3 py-1.5 rounded-full font-medium text-white"
                  style={{ backgroundColor: bg }}
                >
                  Avg:{" "}
                  {HEAT_SCALE_LABELS[Math.round(avgHeatRating)] ||
                    avgHeatRating.toFixed(1)}
                </span>
              );
            })()}

            {Object.entries(tooHotReasonCounts)
              .sort((a, b) => b[1] - a[1])
              .map(([reason, count]) => (
                <span
                    key={reason}
                    className="inline-flex items-center justify-center text-xs px-2.5 py-1 rounded-full"
                    style={{ backgroundColor: 'var(--card-border)', color: 'var(--foreground)' }}
                  >
                  {TOO_HOT_REASON_LABELS[reason as TooHotReason] || reason} ({count})
                </span>
              ))}
          </div>
        )}

      {/* Tag Summary */}
      {Object.keys(tagCounts).length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(tagCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([tag, count]) => {
              const isPositive = (POSITIVE_TAGS as readonly string[]).includes(tag);
              return (
                <span
                  key={tag}
                  className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    isPositive
                      ? "bg-badge-green-bg text-badge-green-text"
                      : "bg-badge-red-bg text-badge-red-text"
                  }`}
                >
                  {REVIEW_TAG_LABELS[tag as ReviewTag] || tag} ({count})
                </span>
              );
            })}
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
        <ReviewFilterList
          reviews={instructor.reviews.map((review) => ({
            id: review.id,
            rating: review.rating,
            reviewText: review.reviewText,
            classType: review.classType,
            isHeated: review.isHeated,
            heatRating: review.heatRating,
            tooHotReason: review.tooHotReason,
            tags: review.tags,
            isAnonymous: review.isAnonymous,
            createdAt: review.createdAt.toISOString(),
            user: review.user,
          }))}
          classTypeCounts={classTypeCounts}
        />
      </div>
    </div>
  );
}
