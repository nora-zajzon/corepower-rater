import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import InstructorCard from "@/components/InstructorCard";
import LocationCard from "@/components/LocationCard";

export const dynamic = "force-dynamic";

export default async function MyListsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const preferences = await prisma.userPreference.findMany({
    where: { userId: session.user.id },
    include: {
      instructor: {
        include: {
          locations: { include: { location: true } },
          reviews: { select: { rating: true } },
        },
      },
      location: {
        include: {
          instructors: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const favoriteInstructors = preferences
    .filter((p) => p.type === "favorite" && p.instructor)
    .map((p) => {
      const inst = p.instructor!;
      const ratings = inst.reviews.map((r) => r.rating);
      const avg =
        ratings.length > 0
          ? ratings.reduce((a, b) => a + b, 0) / ratings.length
          : 0;
      return {
        id: inst.id,
        name: inst.name,
        locations: inst.locations.map((il) => il.location.name),
        avgRating: Math.round(avg * 10) / 10,
        reviewCount: ratings.length,
      };
    });

  const dislikedInstructors = preferences
    .filter((p) => p.type === "dislike" && p.instructor)
    .map((p) => {
      const inst = p.instructor!;
      const ratings = inst.reviews.map((r) => r.rating);
      const avg =
        ratings.length > 0
          ? ratings.reduce((a, b) => a + b, 0) / ratings.length
          : 0;
      return {
        id: inst.id,
        name: inst.name,
        locations: inst.locations.map((il) => il.location.name),
        avgRating: Math.round(avg * 10) / 10,
        reviewCount: ratings.length,
      };
    });

  const favoriteLocations = preferences
    .filter((p) => p.type === "favorite" && p.location)
    .map((p) => {
      const loc = p.location!;
      return {
        id: loc.id,
        name: loc.name,
        city: loc.city,
        state: loc.state,
        instructorCount: loc.instructors.length,
      };
    });

  const dislikedLocations = preferences
    .filter((p) => p.type === "dislike" && p.location)
    .map((p) => {
      const loc = p.location!;
      return {
        id: loc.id,
        name: loc.name,
        city: loc.city,
        state: loc.state,
        instructorCount: loc.instructors.length,
      };
    });

  const isEmpty =
    favoriteInstructors.length === 0 &&
    dislikedInstructors.length === 0 &&
    favoriteLocations.length === 0 &&
    dislikedLocations.length === 0;

  return (
    <div className="max-w-2xl mx-auto space-y-10">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">My Lists</h1>
        <p className="text-sm text-muted">
          Your saved instructors and locations
        </p>
      </div>

      {isEmpty ? (
        <p className="text-sm text-muted py-8 text-center">
          Nothing here yet. Visit an{" "}
          <Link href="/search" className="underline underline-offset-2 hover:text-foreground">
            instructor
          </Link>{" "}
          or location page and tap the heart or thumbs down to save them.
        </p>
      ) : (
        <>
          {/* Favorite Instructors */}
          {favoriteInstructors.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xs font-medium text-muted uppercase tracking-widest">
                Favorite Instructors ({favoriteInstructors.length})
              </h2>
              {favoriteInstructors.map((inst) => (
                <InstructorCard key={inst.id} {...inst} />
              ))}
            </div>
          )}

          {/* Favorite Locations */}
          {favoriteLocations.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xs font-medium text-muted uppercase tracking-widest">
                Favorite Locations ({favoriteLocations.length})
              </h2>
              {favoriteLocations.map((loc) => (
                <LocationCard key={loc.id} {...loc} />
              ))}
            </div>
          )}

          {/* Disliked Instructors */}
          {dislikedInstructors.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xs font-medium text-muted uppercase tracking-widest">
                Disliked Instructors ({dislikedInstructors.length})
              </h2>
              {dislikedInstructors.map((inst) => (
                <InstructorCard key={inst.id} {...inst} />
              ))}
            </div>
          )}

          {/* Disliked Locations */}
          {dislikedLocations.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xs font-medium text-muted uppercase tracking-widest">
                Disliked Locations ({dislikedLocations.length})
              </h2>
              {dislikedLocations.map((loc) => (
                <LocationCard key={loc.id} {...loc} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
