import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { level: true, settings: true, name: true, email: true },
  });

  return NextResponse.json(user);
}

export async function PUT(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const body = await request.json();

  const updateData: Record<string, unknown> = {};

  if (body.level) {
    updateData.level = body.level;
  }
  if (body.settings) {
    updateData.settings = body.settings;
  }
  if (body.name !== undefined) {
    updateData.name = body.name;
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: updateData,
    select: { level: true, settings: true, name: true, email: true },
  });

  return NextResponse.json(user);
}
