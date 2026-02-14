import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseExcel, groupByUnit } from "@/lib/excel-parser";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const name = formData.get("name") as string | null;

    if (!file) {
      return NextResponse.json({ error: "请上传文件" }, { status: 400 });
    }

    if (!name?.trim()) {
      return NextResponse.json({ error: "请输入词表名称" }, { status: 400 });
    }

    const buffer = await file.arrayBuffer();
    const words = parseExcel(buffer);

    if (words.length === 0) {
      return NextResponse.json(
        { error: "未解析到有效单词，请检查文件格式" },
        { status: 400 }
      );
    }

    const groups = groupByUnit(words);

    // 在事务中创建所有数据
    const wordList = await prisma.$transaction(async (tx) => {
      const wl = await tx.wordList.create({
        data: {
          name: name.trim(),
          createdById: userId,
        },
      });

      let unitOrder = 0;
      for (const [unitName, unitWords] of Object.entries(groups)) {
        unitOrder++;
        const unit = await tx.unit.create({
          data: {
            wordListId: wl.id,
            name: unitName,
            order: unitOrder,
          },
        });

        let wordOrder = 0;
        for (const w of unitWords) {
          wordOrder++;
          const word = await tx.word.create({
            data: {
              wordListId: wl.id,
              word: w.word,
              definition: w.definition,
              phonetic: w.phonetic || null,
            },
          });

          await tx.unitWord.create({
            data: {
              unitId: unit.id,
              wordId: word.id,
              order: wordOrder,
            },
          });

          // 如果有预设例句
          if (w.sentence) {
            await tx.sentence.create({
              data: {
                wordId: word.id,
                english: w.sentence,
                chinese: "",
                source: "PRESET",
              },
            });
          }
        }
      }

      // 自动添加到用户词表
      await tx.userWordList.create({
        data: {
          userId,
          wordListId: wl.id,
        },
      });

      return wl;
    });

    return NextResponse.json({
      id: wordList.id,
      name: wordList.name,
      wordCount: words.length,
      unitCount: Object.keys(groups).length,
    });
  } catch {
    return NextResponse.json(
      { error: "导入失败，请重试" },
      { status: 500 }
    );
  }
}
