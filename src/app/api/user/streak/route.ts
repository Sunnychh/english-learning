import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { lastActiveDate: true, streakDays: true },
  });

  if (!user) {
    return NextResponse.json({ error: "用户不存在" }, { status: 404 });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lastActive = user.lastActiveDate
    ? new Date(user.lastActiveDate)
    : null;
  if (lastActive) lastActive.setHours(0, 0, 0, 0);

  let newStreak = user.streakDays;

  if (!lastActive) {
    // 首次活跃
    newStreak = 1;
  } else if (lastActive.getTime() === today.getTime()) {
    // 今天已签到，不变
    return NextResponse.json({ streakDays: user.streakDays });
  } else {
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (lastActive.getTime() === yesterday.getTime()) {
      // 连续
      newStreak = user.streakDays + 1;
    } else {
      // 断签
      newStreak = 1;
    }
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      streakDays: newStreak,
      lastActiveDate: new Date(),
    },
    select: { streakDays: true },
  });

  return NextResponse.json({ streakDays: updated.streakDays });
}
