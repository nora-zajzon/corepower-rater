import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  LOCATION_REVIEW_TAGS,
  RATING_MIN,
  RATING_MAX,
} from "@/lib/locationReviewTypes";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { locationId } = body;

  if (!locationId) {
    return NextResponse.json(
      { error: "locationId is required" },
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

  // Validate required ratings
  const parkingRating = body.parkingRating;
  if (
    typeof parkingRating !== "number" ||
    parkingRating < RATING_MIN ||
    parkingRating > RATING_MAX
  ) {
    return NextResponse.json(
      { error: "Parking rating is required (1-5)" },
      { status: 400 }
    );
  }

  const cleanlinessRating = body.cleanlinessRating;
  if (
    typeof cleanlinessRating !== "number" ||
    cleanlinessRating < RATING_MIN ||
    cleanlinessRating > RATING_MAX
  ) {
    return NextResponse.json(
      { error: "Cleanliness rating is required (1-5)" },
      { status: 400 }
    );
  }

  // Validate tags
  const tags: string[] = Array.isArray(body.tags) ? body.tags : [];
  const validTags = tags.filter((t) =>
    (LOCATION_REVIEW_TAGS as readonly string[]).includes(t)
  );

  // Validate review text
  if (
    !body.reviewText ||
    typeof body.reviewText !== "string" ||
    body.reviewText.trim().length < 50
  ) {
    return NextResponse.json(
      { error: "Review must be at least 50 characters" },
      { status: 400 }
    );
  }

  // studioRoomCount is optional but if provided must be >= 1
  if (
    body.studioRoomCount !== null &&
    body.studioRoomCount !== undefined &&
    (typeof body.studioRoomCount !== "number" || body.studioRoomCount < 1)
  ) {
    return NextResponse.json(
      { error: "studioRoomCount must be a positive number" },
      { status: 400 }
    );
  }

  const review = await prisma.locationReview.create({
    data: {
      userId: session.user.id,
      locationId,
      parkingRating,
      cleanlinessRating,
      tags: validTags,
      studioRoomCount: body.studioRoomCount ?? null,
      reviewText: body.reviewText.trim(),
      isAnonymous: body.isAnonymous !== false,
    },
    include: {
      location: true,
    },
  });

  return NextResponse.json(review, { status: 201 });
}
