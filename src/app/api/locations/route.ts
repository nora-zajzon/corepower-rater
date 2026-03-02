import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { aggregateCategoryAverages } from "@/lib/locationReviewTypes";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";

  const locations = await prisma.location.findMany({
    where: query
      ? { name: { contains: query, mode: "insensitive" } }
      : undefined,
    include: {
      _count: { select: { instructors: true } },
      locationReviews: true,
    },
    orderBy: { name: "asc" },
  });

  const result = locations.map((loc) => ({
    id: loc.id,
    name: loc.name,
    city: loc.city,
    state: loc.state,
    instructorCount: loc._count.instructors,
    locationReviewCount: loc.locationReviews.length,
    categoryAverages: aggregateCategoryAverages(
      loc.locationReviews as unknown as Record<string, unknown>[]
    ),
  }));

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
