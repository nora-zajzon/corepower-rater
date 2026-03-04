import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const instructor = await prisma.instructor.findUnique({
    where: { id },
    include: {
      locations: { include: { location: true } },
      reviews: {
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!instructor) {
    return NextResponse.json(
      { error: "Instructor not found" },
      { status: 404 }
    );
  }

  const ratings = instructor.reviews.map((r) => r.rating);
  const avgRating =
    ratings.length > 0
      ? ratings.reduce((a, b) => a + b, 0) / ratings.length
      : 0;

  const distribution = [0, 0, 0, 0, 0];
  ratings.forEach((r) => distribution[r - 1]++);

  // Class type aggregation
  const classTypeCounts: Record<string, number> = {};
  instructor.reviews.forEach((r) => {
    classTypeCounts[r.classType] = (classTypeCounts[r.classType] || 0) + 1;
  });

  // Heat aggregation
  const heatedReviews = instructor.reviews.filter((r) => r.isHeated);
  const heatRatings = heatedReviews
    .map((r) => r.heatRating)
    .filter((h): h is number => h !== null);
  const avgHeatRating =
    heatRatings.length > 0
      ? heatRatings.reduce((a, b) => a + b, 0) / heatRatings.length
      : null;

  const tooHotReasonCounts: Record<string, number> = {};
  heatedReviews.forEach((r) => {
    if (r.tooHotReason) {
      tooHotReasonCounts[r.tooHotReason] =
        (tooHotReasonCounts[r.tooHotReason] || 0) + 1;
    }
  });

  return NextResponse.json({
    ...instructor,
    avgRating: Math.round(avgRating * 10) / 10,
    reviewCount: ratings.length,
    ratingDistribution: distribution,
    classTypeCounts,
    heatedClassCount: heatedReviews.length,
    avgHeatRating:
      avgHeatRating !== null
        ? Math.round(avgHeatRating * 10) / 10
        : null,
    tooHotReasonCounts,
  });
}
