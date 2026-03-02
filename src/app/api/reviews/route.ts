import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CLASS_TYPES } from "@/lib/classTypes";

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
    isAnonymous,
  } = body;

  // Validation
  if (!rating || !reviewText || !classType) {
    return NextResponse.json(
      { error: "Rating, review text, and class type are required" },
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

  // Resolve instructor ID — either provided directly or via auto-creation
  let resolvedInstructorId = instructorId;

  if (!resolvedInstructorId) {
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

    // Upsert instructor
    const instructor = await prisma.instructor.upsert({
      where: {
        name_locationId: {
          name: instructorName,
          locationId: location.id,
        },
      },
      update: {},
      create: {
        name: instructorName,
        locationId: location.id,
      },
    });

    resolvedInstructorId = instructor.id;
  }

  const review = await prisma.review.create({
    data: {
      userId: session.user.id,
      instructorId: resolvedInstructorId,
      rating,
      reviewText,
      classType,
      isHeated: isHeated || false,
      heatRating: isHeated ? heatRating || null : null,
      tooHotReason: isHeated && heatRating >= 4 ? tooHotReason || null : null,
      isAnonymous: isAnonymous !== false,
    },
    include: {
      instructor: {
        include: { location: true },
      },
    },
  });

  return NextResponse.json(review, { status: 201 });
}
