import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const { wordListId } = await request.json();

  if (!wordListId) {
    return NextResponse.json({ error: "缺少 wordListId" }, { status: 400 });
  }

  await prisma.userWordList.deleteMany({
    where: { userId, wordListId },
  });

  return NextResponse.json({ ok: true });
}
