import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ unitId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const { unitId } = await params;
  const userId = (session.user as { id: string }).id;

  const unit = await prisma.unit.findUnique({
    where: { id: unitId },
    include: {
      wordList: { select: { name: true } },
      unitWords: {
        orderBy: { order: "asc" },
        include: {
          word: {
            include: {
              sentences: { take: 1 },
              learningProgress: {
                where: { userId },
                take: 1,
              },
            },
          },
        },
      },
    },
  });

  if (!unit) {
    return NextResponse.json({ error: "单元不存在" }, { status: 404 });
  }

  const words = unit.unitWords.map((uw) => ({
    id: uw.word.id,
    word: uw.word.word,
    phonetic: uw.word.phonetic,
    definition: uw.word.definition,
    sentence: uw.word.sentences[0] || null,
    status: uw.word.learningProgress[0]?.status || "NEW",
  }));

  return NextResponse.json({
    unitId: unit.id,
    unitName: unit.name,
    wordListName: unit.wordList.name,
    words,
  });
}
