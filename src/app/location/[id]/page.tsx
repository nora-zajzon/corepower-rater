import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import LocationInstructorList from "@/components/LocationInstructorList";
import LocationReviewForm from "@/components/LocationReviewForm";
import LocationReviewCard from "@/components/LocationReviewCard";
import ReviewToggle from "@/components/ReviewToggle";
import PreferenceButton from "@/components/PreferenceButton";
import {
  LOCATION_REVIEW_CATEGORIES,
  CATEGORY_LABELS,
  aggregateCategoryAverages,
} from "@/lib/locationReviewTypes";

export const dynamic = "force-dynamic";

export default async function LocationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const location = await prisma.location.findUnique({
    where: { id },
    include: {
      instructors: {
        include: {
          instructor: {
            include: {
              reviews: { select: { rating: true } },
            },
          },
        },
      },
      locationReviews: {
        include: { user: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!location) notFound();

  const session = await getServerSession(authOptions);
  let currentPreference: "favorite" | "dislike" | null = null;
  if (session?.user?.id) {
    const pref = await prisma.userPreference.findFirst({
      where: { userId: session.user.id, locationId: id },
    });
    if (pref) currentPreference = pref.type as "favorite" | "dislike";
  }

  const instructors = location.instructors.map((il) => {
    const inst = il.instructor;
    const ratings = inst.reviews.map((r) => r.rating);
    const avg =
      ratings.length > 0
        ? ratings.reduce((a, b) => a + b, 0) / ratings.length
        : 0;
    return {
      id: inst.id,
      name: inst.name,
      locations: [location.name],
      avgRating: Math.round(avg * 10) / 10,
      reviewCount: ratings.length,
    };
  });

  const categoryAverages = aggregateCategoryAverages(
    location.locationReviews as unknown as Record<string, unknown>[]
  );

  const roomCounts = location.locationReviews
    .map((r) => r.studioRoomCount)
    .filter((v): v is number => v !== null);
  const avgRoomCount =
    roomCounts.length > 0
      ? Math.round(roomCounts.reduce((a, b) => a + b, 0) / roomCounts.length)
      : null;

  return (
    <div className="max-w-2xl mx-auto space-y-10">
      {/* Header */}
      <div className="space-y-2">
        {(location.city || location.state) && (
          <p className="text-xs font-medium text-muted uppercase tracking-widest">
            {[location.city, location.state].filter(Boolean).join(", ")}
          </p>
        )}
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight">{location.name}</h1>
          <PreferenceButton locationId={location.id} currentPreference={currentPreference} />
        </div>
        {location.locationReviews.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-1">
            {LOCATION_REVIEW_CATEGORIES.map((cat) => {
              const avg = categoryAverages[cat];
              if (avg === null) return null;
              return (
                <span
                  key={cat}
                  className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border border-card-border bg-card-bg text-muted"
                >
                  {CATEGORY_LABELS[cat]}{""}
                  <span className="font-semibold text-foreground">{avg.toFixed(1)}</span>
                  <span className="text-warm">&#9733;</span>
                </span>
              );
            })}
            {avgRoomCount !== null && (
              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border border-card-border bg-card-bg text-muted">
                Rooms
                <span className="font-semibold text-foreground">{avgRoomCount}</span>
              </span>
            )}
          </div>
        )}
        <p className="text-sm text-muted">
          {instructors.length}{" "}
          {instructors.length === 1 ? "instructor" : "instructors"}
          {" · "}
          {location.locationReviews.length}{" "}
          {location.locationReviews.length === 1
            ? "location review"
            : "location reviews"}
        </p>
      </div>

      {/* Instructors */}
      <div className="space-y-4">
        <h3 className="text-xs font-medium text-muted uppercase tracking-widest">
          Instructors ({instructors.length})
        </h3>
        <LocationInstructorList instructors={instructors} />
      </div>

      {/* Location Reviews */}
      <div className="space-y-4">
        <ReviewToggle
          heading={
            <h2 className="text-xs font-medium text-muted uppercase tracking-widest">
              Location Reviews ({location.locationReviews.length})
            </h2>
          }
        >
          <LocationReviewForm locationId={location.id} />
        </ReviewToggle>
        {location.locationReviews.length === 0 ? (
          <p className="text-sm text-muted py-8 text-center">
            No location reviews yet. Be the first!
          </p>
        ) : (
          <div className="space-y-3">
            {location.locationReviews.map((review) => (
              <LocationReviewCard
                key={review.id}
                id={review.id}
                parkingRating={review.parkingRating}
                showerRating={review.showerRating}
                soapStocked={review.soapStocked}
                toiletRating={review.toiletRating}
                amenitiesStocked={review.amenitiesStocked}
                changingAreaRating={review.changingAreaRating}
                flooringRating={review.flooringRating}
                mirrorsRating={review.mirrorsRating}
                weightsOrganization={review.weightsOrganization}
                weightsQuality={review.weightsQuality}
                blocksCleanliness={review.blocksCleanliness}
                blocksQuality={review.blocksQuality}
                studioRoomCount={review.studioRoomCount}
                rentedMat={review.rentedMat}
                matQuality={review.matQuality}
                matCleanliness={review.matCleanliness}
                rentedTowel={review.rentedTowel}
                towelQuality={review.towelQuality}
                towelCleanliness={review.towelCleanliness}
                reviewText={review.reviewText}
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
