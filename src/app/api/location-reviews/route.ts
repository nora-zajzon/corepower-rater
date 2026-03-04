import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  REQUIRED_RATING_FIELDS,
  OPTIONAL_MAT_FIELDS,
  OPTIONAL_TOWEL_FIELDS,
  RATING_MIN,
  RATING_MAX,
} from "@/lib/locationReviewTypes";

function validateOptionalRating(val: unknown): val is number | null {
  if (val === null || val === undefined) return true;
  return typeof val === "number" && val >= RATING_MIN && val <= RATING_MAX;
}

function toNullableInt(val: unknown): number | null {
  if (val === null || val === undefined) return null;
  if (typeof val === "number" && val >= RATING_MIN && val <= RATING_MAX)
    return val;
  return null;
}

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

  // Validate review text — required, minimum 100 characters
  if (!body.reviewText || typeof body.reviewText !== "string" || body.reviewText.trim().length < 100) {
    return NextResponse.json(
      { error: "Review must be at least 100 characters" },
      { status: 400 }
    );
  }

  // Validate all rating fields — each is optional but if provided must be 1-5
  const allRatingFields = [
    ...REQUIRED_RATING_FIELDS,
    ...OPTIONAL_MAT_FIELDS,
    ...OPTIONAL_TOWEL_FIELDS,
  ];
  for (const field of allRatingFields) {
    if (!validateOptionalRating(body[field])) {
      return NextResponse.json(
        {
          error: `${field} must be between ${RATING_MIN} and ${RATING_MAX}`,
        },
        { status: 400 }
      );
    }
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

  const rentedMat = body.rentedMat || false;
  const rentedTowel = body.rentedTowel || false;

  const review = await prisma.locationReview.create({
    data: {
      userId: session.user.id,
      locationId,
      parkingRating: toNullableInt(body.parkingRating),
      showerRating: toNullableInt(body.showerRating),
      soapStocked:
        typeof body.soapStocked === "boolean" ? body.soapStocked : null,
      toiletRating: toNullableInt(body.toiletRating),
      amenitiesStocked:
        typeof body.amenitiesStocked === "boolean"
          ? body.amenitiesStocked
          : null,
      changingAreaRating: toNullableInt(body.changingAreaRating),
      flooringRating: toNullableInt(body.flooringRating),
      mirrorsRating: toNullableInt(body.mirrorsRating),
      weightsOrganization: toNullableInt(body.weightsOrganization),
      weightsQuality: toNullableInt(body.weightsQuality),
      blocksCleanliness: toNullableInt(body.blocksCleanliness),
      blocksQuality: toNullableInt(body.blocksQuality),
      studioRoomCount: body.studioRoomCount ?? null,
      rentedMat,
      matQuality: rentedMat ? toNullableInt(body.matQuality) : null,
      matCleanliness: rentedMat ? toNullableInt(body.matCleanliness) : null,
      rentedTowel,
      towelQuality: rentedTowel ? toNullableInt(body.towelQuality) : null,
      towelCleanliness: rentedTowel
        ? toNullableInt(body.towelCleanliness)
        : null,
      reviewText: body.reviewText || null,
      isAnonymous: body.isAnonymous !== false,
    },
    include: {
      location: true,
    },
  });

  return NextResponse.json(review, { status: 201 });
}
