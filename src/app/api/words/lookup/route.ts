import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { chatCompletion } from "@/lib/ai/volcengine";

function normalize(raw: string): string {
  return raw.replace(/[^a-zA-Z'-]/g, "").toLowerCase();
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = searchParams.get("word");
  const sentenceContext = searchParams.get("sentence") || undefined;

  if (!raw) {
    return NextResponse.json({ error: "缺少 word 参数" }, { status: 400 });
  }

  const word = normalize(raw);
  if (!word) {
    return NextResponse.json({ found: false });
  }

  // 1. 查 DictionaryCache（AI 完整释义缓存）
  const cached = await prisma.dictionaryCache.findUnique({
    where: { word },
  });

  if (cached) {
    return NextResponse.json({
      found: true,
      word: cached.word,
      phonetic: cached.phonetic,
      definition: cached.definition,
    });
  }

  // 2. 查 Word 表（COCA 词表，已有释义+音标）
  const wordRecord = await prisma.word.findFirst({
    where: { word: { equals: word, mode: "insensitive" } },
    select: { word: true, phonetic: true, definition: true },
  });

  // 3. 尝试 AI 生成完整释义（包含所有词性），写入 DictionaryCache
  try {
    const contextHint = sentenceContext
      ? `\nThe word appears in this sentence: "${sentenceContext}". Mark the matching definition with a ★.`
      : "";

    const response = await chatCompletion([
      {
        role: "system",
        content: `You are a concise English-Chinese dictionary. Given an English word, return ONLY a JSON object:
- "phonetic": IPA notation (e.g. "/kæt/")
- "definition": Chinese definitions for ALL common parts of speech, one per line, format "词性. 释义"${contextHint}

Example for "run":
{"phonetic": "/rʌn/", "definition": "v. 跑，奔跑；运行，运转\\nn. 奔跑；路程"}

Keep each definition concise (≤8 Chinese chars per sense). Include 2-4 most common senses.`,
      },
      {
        role: "user",
        content: word,
      },
    ]);

    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      const phonetic = parsed.phonetic || wordRecord?.phonetic || null;
      const definition = parsed.definition || wordRecord?.definition || word;

      await prisma.dictionaryCache.create({
        data: { word, phonetic, definition },
      });

      return NextResponse.json({
        found: true,
        word,
        phonetic,
        definition,
      });
    }
  } catch {
    // AI 失败，回退到 Word 表
  }

  // 4. 回退：用 Word 表的释义
  if (wordRecord) {
    return NextResponse.json({
      found: true,
      word: wordRecord.word,
      phonetic: wordRecord.phonetic,
      definition: wordRecord.definition,
    });
  }

  return NextResponse.json({ found: false });
}
