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

  return NextResponse.json({
    ...instructor,
    avgRating: Math.round(avgRating * 10) / 10,
    reviewCount: ratings.length,
    ratingDistribution: distribution,
  });
}
