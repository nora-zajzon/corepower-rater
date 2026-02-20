import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";

  const instructors = await prisma.instructor.findMany({
    where: query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { gym: { contains: query, mode: "insensitive" } },
          ],
        }
      : undefined,
    include: {
      reviews: {
        select: { rating: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const result = instructors.map((instructor) => {
    const ratings = instructor.reviews.map((r) => r.rating);
    const avgRating =
      ratings.length > 0
        ? ratings.reduce((a, b) => a + b, 0) / ratings.length
        : 0;
    return {
      id: instructor.id,
      name: instructor.name,
      gym: instructor.gym,
      location: instructor.location,
      avgRating: Math.round(avgRating * 10) / 10,
      reviewCount: ratings.length,
    };
  });

  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { name, gym, location } = body;

  if (!name || !gym || !location) {
    return NextResponse.json(
      { error: "Name, gym, and location are required" },
      { status: 400 }
    );
  }

  const instructor = await prisma.instructor.create({
    data: { name, gym, location },
  });

  return NextResponse.json(instructor, { status: 201 });
}
