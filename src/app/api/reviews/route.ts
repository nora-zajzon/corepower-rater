import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CLASS_TYPES, REVIEW_TAGS } from "@/lib/classTypes";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const {
    instructorId,
    locationName,
    instructorName,
    rating,
    reviewText,
    classType,
    isHeated,
    heatRating,
    tooHotReason,
    tags,
    isAnonymous,
  } = body;

  // Validation
  if (!rating || !reviewText || !classType) {
    return NextResponse.json(
      { error: "Rating, review text, and class type are required" },
      { status: 400 }
    );
  }

  if (typeof reviewText !== "string" || reviewText.trim().length < 100) {
    return NextResponse.json(
      { error: "Review must be at least 100 characters" },
      { status: 400 }
    );
  }

  if (rating < 1 || rating > 5) {
    return NextResponse.json(
      { error: "Rating must be between 1 and 5" },
      { status: 400 }
    );
  }

  if (!CLASS_TYPES.includes(classType)) {
    return NextResponse.json(
      { error: "Invalid class type" },
      { status: 400 }
    );
  }

  const validTags = Array.isArray(tags)
    ? tags.filter((t: string) => (REVIEW_TAGS as readonly string[]).includes(t))
    : [];

  let resolvedInstructorId = instructorId;
  let resolvedLocationId: string | null = null;

  if (instructorId && locationName) {
    // Existing instructor being linked to a new location
    const location = await prisma.location.upsert({
      where: { name: locationName },
      update: {},
      create: { name: locationName },
    });
    resolvedLocationId = location.id;

    // Ensure instructor-location link exists
    await prisma.instructorLocation.upsert({
      where: {
        instructorId_locationId: {
          instructorId,
          locationId: location.id,
        },
      },
      update: {},
      create: {
        instructorId,
        locationId: location.id,
      },
    });
  } else if (!resolvedInstructorId) {
    if (!locationName || !instructorName) {
      return NextResponse.json(
        {
          error:
            "Either instructorId or both locationName and instructorName are required",
        },
        { status: 400 }
      );
    }

    // Upsert location
    const location = await prisma.location.upsert({
      where: { name: locationName },
      update: {},
      create: { name: locationName },
    });
    resolvedLocationId = location.id;

    // Find existing instructor by name (case-insensitive)
    let instructor = await prisma.instructor.findFirst({
      where: { name: { equals: instructorName, mode: "insensitive" } },
    });

    if (!instructor) {
      // Create new instructor
      instructor = await prisma.instructor.create({
        data: { name: instructorName },
      });
    }

    // Ensure instructor-location link exists
    await prisma.instructorLocation.upsert({
      where: {
        instructorId_locationId: {
          instructorId: instructor.id,
          locationId: location.id,
        },
      },
      update: {},
      create: {
        instructorId: instructor.id,
        locationId: location.id,
      },
    });

    resolvedInstructorId = instructor.id;
  }

  const review = await prisma.review.create({
    data: {
      userId: session.user.id,
      instructorId: resolvedInstructorId,
      locationId: resolvedLocationId,
      rating,
      reviewText,
      classType,
      isHeated: isHeated || false,
      heatRating: isHeated ? heatRating || null : null,
      tooHotReason: isHeated && heatRating >= 4 ? tooHotReason || null : null,
      tags: validTags,
      isAnonymous: isAnonymous !== false,
    },
    include: {
      instructor: {
        include: { locations: { include: { location: true } } },
      },
    },
  });

  return NextResponse.json(review, { status: 201 });
}
