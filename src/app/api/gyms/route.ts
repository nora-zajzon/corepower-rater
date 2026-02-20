import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const instructors = await prisma.instructor.findMany({
    select: { gym: true },
    distinct: ["gym"],
    orderBy: { gym: "asc" },
  });

  const gyms = instructors.map((i) => i.gym);
  return NextResponse.json(gyms);
}
