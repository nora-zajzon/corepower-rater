import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const preferences = await prisma.userPreference.findMany({
    where: { userId: session.user.id },
    include: {
      instructor: {
        include: {
          locations: { include: { location: true } },
          reviews: { select: { rating: true } },
        },
      },
      location: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(preferences);
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { type, instructorId, locationId } = await request.json();

  if (!["favorite", "dislike"].includes(type)) {
    return NextResponse.json({ error: "Type must be 'favorite' or 'dislike'" }, { status: 400 });
  }

  if (!instructorId && !locationId) {
    return NextResponse.json({ error: "instructorId or locationId required" }, { status: 400 });
  }

  // Remove opposite preference if it exists (e.g. remove dislike when favoriting)
  const oppositeType = type === "favorite" ? "dislike" : "favorite";
  await prisma.userPreference.deleteMany({
    where: {
      userId: session.user.id,
      type: oppositeType,
      ...(instructorId ? { instructorId } : { locationId }),
    },
  });

  const preference = await prisma.userPreference.upsert({
    where: instructorId
      ? { userId_type_instructorId: { userId: session.user.id, type, instructorId } }
      : { userId_type_locationId: { userId: session.user.id, type, locationId } },
    update: {},
    create: {
      userId: session.user.id,
      type,
      instructorId: instructorId || null,
      locationId: locationId || null,
    },
  });

  return NextResponse.json(preference, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { type, instructorId, locationId } = await request.json();

  await prisma.userPreference.deleteMany({
    where: {
      userId: session.user.id,
      type,
      ...(instructorId ? { instructorId } : { locationId }),
    },
  });

  return NextResponse.json({ success: true });
}
