import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";
  const locationId = searchParams.get("locationId") || "";

  const instructors = await prisma.instructor.findMany({
    where: {
      ...(query
        ? {
            OR: [
              { name: { contains: query, mode: "insensitive" as const } },
              {
                locations: {
                  some: {
                    location: {
                      name: { contains: query, mode: "insensitive" as const },
                    },
                  },
                },
              },
            ],
          }
        : undefined),
      ...(locationId
        ? { locations: { some: { locationId } } }
        : undefined),
    },
    include: {
      reviews: {
        select: { rating: true },
      },
      locations: {
        include: { location: { select: { id: true, name: true } } },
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
      location: instructor.locations[0]?.location.name || "Unknown",
      locations: instructor.locations.map((il) => il.location.name),
      avgRating: Math.round(avgRating * 10) / 10,
      reviewCount: ratings.length,
    };
  });

  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { name, locationId } = body;

  if (!name || !locationId) {
    return NextResponse.json(
      { error: "Name and locationId are required" },
      { status: 400 }
    );
  }

  const location = await prisma.location.findUnique({
    where: { id: locationId },
  });
  if (!location) {
    return NextResponse.json(
      { error: "Location not found" },
      { status: 404 }
    );
  }

  const instructor = await prisma.instructor.create({
    data: {
      name,
      locations: {
        create: { locationId },
      },
    },
    include: { locations: { include: { location: true } } },
  });

  return NextResponse.json(instructor, { status: 201 });
}
