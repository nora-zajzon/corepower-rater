import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";

  const locations = await prisma.location.findMany({
    where: query
      ? { name: { contains: query, mode: "insensitive" } }
      : undefined,
    include: {
      _count: { select: { instructors: true } },
      locationReviews: {
        select: { parkingRating: true, cleanlinessRating: true },
      },
    },
    orderBy: { name: "asc" },
  });

  const result = locations.map((loc) => {
    const parkingRatings = loc.locationReviews
      .map((r) => r.parkingRating)
      .filter((v): v is number => v !== null);
    const cleanlinessRatings = loc.locationReviews
      .map((r) => r.cleanlinessRating)
      .filter((v): v is number => v !== null);

    return {
      id: loc.id,
      name: loc.name,
      city: loc.city,
      state: loc.state,
      instructorCount: loc._count.instructors,
      locationReviewCount: loc.locationReviews.length,
      avgParking:
        parkingRatings.length > 0
          ? Math.round(
              (parkingRatings.reduce((a, b) => a + b, 0) /
                parkingRatings.length) *
                10
            ) / 10
          : null,
      avgCleanliness:
        cleanlinessRatings.length > 0
          ? Math.round(
              (cleanlinessRatings.reduce((a, b) => a + b, 0) /
                cleanlinessRatings.length) *
                10
            ) / 10
          : null,
    };
  });

  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { name, city, state } = body;

  if (!name) {
    return NextResponse.json(
      { error: "Location name is required" },
      { status: 400 }
    );
  }

  const existing = await prisma.location.findUnique({ where: { name } });
  if (existing) {
    return NextResponse.json(existing);
  }

  const location = await prisma.location.create({
    data: { name, city: city || null, state: state || null },
  });

  return NextResponse.json(location, { status: 201 });
}
