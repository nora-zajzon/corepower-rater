import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";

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
    },
  });

  if (!location) {
    return NextResponse.json(
      { error: "Location not found" },
      { status: 404 }
    );
  }

  const totalInstructorCount = location.instructors.length;

  const allInstructors = location.instructors.map((il) => il.instructor);

  const filtered = query
    ? allInstructors.filter((i) =>
        i.name.toLowerCase().includes(query.toLowerCase())
      )
    : allInstructors;

  const instructors = filtered.map((instructor) => {
    const ratings = instructor.reviews.map((r) => r.rating);
    const avgRating =
      ratings.length > 0
        ? ratings.reduce((a, b) => a + b, 0) / ratings.length
        : 0;
    return {
      id: instructor.id,
      name: instructor.name,
      location: location.name,
      avgRating: Math.round(avgRating * 10) / 10,
      reviewCount: ratings.length,
    };
  });

  return NextResponse.json({
    id: location.id,
    name: location.name,
    city: location.city,
    state: location.state,
    instructorCount: totalInstructorCount,
    instructors,
  });
}
