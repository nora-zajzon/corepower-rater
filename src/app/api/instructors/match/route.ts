import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const name = searchParams.get("name") || "";
  const locationId = searchParams.get("locationId") || "";

  if (!name || name.length < 2) {
    return NextResponse.json([]);
  }

  // Find instructors with matching name
  const matches = await prisma.instructor.findMany({
    where: {
      name: { equals: name, mode: "insensitive" },
    },
    include: {
      locations: {
        include: {
          location: {
            select: { id: true, name: true, city: true, state: true },
          },
        },
      },
      _count: { select: { reviews: true } },
    },
  });

  if (matches.length === 0) {
    return NextResponse.json([]);
  }

  // Determine target location's city for region matching
  let targetCity: string | null = null;
  if (locationId) {
    const targetLocation = await prisma.location.findUnique({
      where: { id: locationId },
      select: { city: true },
    });
    targetCity = targetLocation?.city || null;
  }

  const result = matches.map((instructor) => {
    const instructorCities = instructor.locations
      .map((il) => il.location.city)
      .filter(Boolean);
    const sameRegion = targetCity
      ? instructorCities.some(
          (c) => c?.toLowerCase() === targetCity?.toLowerCase()
        )
      : false;

    return {
      id: instructor.id,
      name: instructor.name,
      locations: instructor.locations.map((il) => il.location.name),
      reviewCount: instructor._count.reviews,
      sameRegion,
      alreadyAtLocation: instructor.locations.some(
        (il) => il.locationId === locationId
      ),
    };
  });

  // Sort: same region first, then by review count
  result.sort((a, b) => {
    if (a.sameRegion !== b.sameRegion) return a.sameRegion ? -1 : 1;
    return b.reviewCount - a.reviewCount;
  });

  return NextResponse.json(result);
}
