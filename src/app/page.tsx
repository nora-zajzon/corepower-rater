import SearchBar from "@/components/SearchBar";
import InstructorCard from "@/components/InstructorCard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Home() {
  const instructors = await prisma.instructor.findMany({
    include: { reviews: { select: { rating: true } } },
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
      gym: inst.gym,
      avgRating: Math.round(avg * 10) / 10,
      reviewCount: ratings.length,
    };
  });

  return (
    <div className="space-y-10">
      <section className="text-center space-y-4 py-12">
        <h1 className="text-4xl font-bold">Rate Your Fitness Instructors</h1>
        <p className="text-muted text-lg">
          Find and review fitness instructors at gyms and studios near you.
        </p>
        <div className="flex justify-center">
          <SearchBar />
        </div>
      </section>

      {featured.length > 0 && (
        <section>
          <h2 className="text-2xl font-semibold mb-4">Recent Instructors</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featured.map((inst) => (
              <InstructorCard key={inst.id} {...inst} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
