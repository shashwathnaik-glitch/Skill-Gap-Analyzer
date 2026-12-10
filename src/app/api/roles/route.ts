import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const roles = await prisma.role.findMany({
      include: {
        roleSkills: {
          include: { skill: true },
          orderBy: { weight: "desc" },
        },
      },
      orderBy: { title: "asc" },
    });

    return NextResponse.json({ roles });
  } catch (error) {
    console.error("Failed to load roles:", error);
    return NextResponse.json(
      { error: "Failed to load roles", roles: [] },
      { status: 500 }
    );
  }
}
