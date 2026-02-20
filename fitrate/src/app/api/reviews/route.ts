import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { instructorId, rating, reviewText, wouldRecommend, fitnessType, typeSpecific } = body;

  if (!instructorId || !rating || !reviewText || wouldRecommend === undefined || !fitnessType) {
    return NextResponse.json(
      { error: "All fields are required" },
      { status: 400 }
    );
  }

  if (rating < 1 || rating > 5) {
    return NextResponse.json(
      { error: "Rating must be between 1 and 5" },
      { status: 400 }
    );
  }

  const existing = await prisma.review.findUnique({
    where: {
      userId_instructorId: {
        userId: session.user.id,
        instructorId,
      },
    },
  });

  if (existing) {
    return NextResponse.json(
      { error: "You have already reviewed this instructor" },
      { status: 409 }
    );
  }

  const review = await prisma.review.create({
    data: {
      userId: session.user.id,
      instructorId,
      rating,
      reviewText,
      wouldRecommend,
      fitnessType,
      typeSpecific: typeSpecific || undefined,
    },
  });

  return NextResponse.json(review, { status: 201 });
}
