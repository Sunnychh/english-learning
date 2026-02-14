import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const { id } = await params;
  const userId = (session.user as { id: string }).id;

  const wordList = await prisma.wordList.findUnique({
    where: { id },
    include: {
      units: {
        orderBy: { order: "asc" },
        include: {
          unitWords: { select: { id: true } },
          unitProgress: {
            where: { userId },
            take: 1,
          },
        },
      },
      words: { select: { id: true } },
    },
  });

  if (!wordList) {
    return NextResponse.json({ error: "词表不存在" }, { status: 404 });
  }

  return NextResponse.json({
    id: wordList.id,
    name: wordList.name,
    description: wordList.description,
    wordCount: wordList.words.length,
    units: wordList.units.map((unit) => {
      const progress = unit.unitProgress[0];
      return {
        id: unit.id,
        name: unit.name,
        order: unit.order,
        wordCount: unit.unitWords.length,
        learningCompleted: progress?.learningCompleted ?? false,
        dictationStars: progress?.dictationStars ?? 0,
        translationStars: progress?.translationStars ?? 0,
      };
    }),
  });
}
