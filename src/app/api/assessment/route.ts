import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assessmentQuestions, calculateLevel } from "@/lib/assessment-data";
import { UserLevel } from "@/generated/prisma/client";

export async function GET() {
  return NextResponse.json({ questions: assessmentQuestions });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const { answers } = await request.json();

  if (!Array.isArray(answers) || answers.length !== assessmentQuestions.length) {
    return NextResponse.json(
      { error: "答案数量不正确" },
      { status: 400 }
    );
  }

  const { level, score } = calculateLevel(answers);

  await prisma.user.update({
    where: { id: (session.user as { id: string }).id },
    data: {
      level: level as UserLevel,
      assessmentCompleted: true,
    },
  });

  return NextResponse.json({ level, score });
}
