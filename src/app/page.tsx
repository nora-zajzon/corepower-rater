import SearchBar from "@/components/SearchBar";
import InstructorCard from "@/components/InstructorCard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Home() {
  const instructors = await prisma.instructor.findMany({
    include: {
      reviews: { select: { rating: true } },
      location: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 12,
  });

  const featured = instructors.map((inst) => {
    const ratings = inst.reviews.map((r) => r.rating);
    const avg =
      ratings.length > 0
        ? ratings.reduce((a, b) => a + b, 0) / ratings.length
        : 0;
    return {
      id: inst.id,
      name: inst.name,
      location: inst.location.name,
      avgRating: Math.round(avg * 10) / 10,
      reviewCount: ratings.length,
    };
  });

  return (
    <div className="space-y-16">
      <section className="text-center space-y-6 pt-16 pb-8">
        <h1 className="text-5xl font-bold tracking-tight leading-[1.1]">
          Rate your <span className="text-accent">CorePower</span>
          <br />
          yoga experience.
        </h1>
        <p className="text-muted text-lg max-w-md mx-auto leading-relaxed">
          Find instructors, read reviews, and share your own.
        </p>
        <div className="flex justify-center pt-2">
          <SearchBar />
        </div>
      </section>

      {featured.length > 0 && (
        <section>
          <h2 className="text-xs font-medium text-muted uppercase tracking-widest mb-6">
            Recent Instructors
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {featured.map((inst) => (
              <InstructorCard key={inst.id} {...inst} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
