import type { PrismaClient } from "../src/generated/prisma/client";
import { parseCocaExcel, type CocaWord } from "../src/lib/coca-parser";

interface WordListConfig {
  tag: string;
  name: string;
  description: string;
}

const WORD_LIST_CONFIGS: WordListConfig[] = [
  { tag: "zk", name: "中考核心词汇", description: "COCA 20000 高频词中的中考核心词汇" },
  { tag: "gk", name: "高考核心词汇", description: "COCA 20000 高频词中的高考核心词汇" },
  { tag: "cet4", name: "四级核心词汇", description: "COCA 20000 高频词中的大学英语四级核心词汇" },
  { tag: "cet6", name: "六级核心词汇", description: "COCA 20000 高频词中的大学英语六级核心词汇" },
  { tag: "ky", name: "考研核心词汇", description: "COCA 20000 高频词中的考研核心词汇" },
  { tag: "ielts", name: "雅思核心词汇", description: "COCA 20000 高频词中的雅思核心词汇" },
  { tag: "toefl", name: "托福核心词汇", description: "COCA 20000 高频词中的托福核心词汇" },
];

const WORDS_PER_UNIT = 10;
const BATCH_SIZE = 5000;

function filterAndDedup(allWords: CocaWord[], tag: string): CocaWord[] {
  const filtered = allWords
    .filter((w) => w.tags.includes(tag))
    .sort((a, b) => a.rank - b.rank);

  // Deduplicate by word name, keeping the one with the highest frequency (lowest rank)
  const seen = new Map<string, CocaWord>();
  for (const w of filtered) {
    const key = w.word.toLowerCase();
    if (!seen.has(key)) {
      seen.set(key, w);
    }
  }
  return Array.from(seen.values());
}

async function seedOneWordList(
  prisma: PrismaClient,
  config: WordListConfig,
  words: CocaWord[]
) {
  // Check if already exists
  const existing = await prisma.wordList.findFirst({
    where: { name: config.name, isBuiltin: true },
  });
  if (existing) {
    console.log(`  ${config.name}: already exists, skipping.`);
    return;
  }

  // Create word list
  const wordList = await prisma.wordList.create({
    data: {
      name: config.name,
      description: config.description,
      isBuiltin: true,
      createdById: null,
    },
  });

  // Batch create words
  const wordIds: string[] = [];
  for (let i = 0; i < words.length; i += BATCH_SIZE) {
    const batch = words.slice(i, i + BATCH_SIZE);
    const created = await prisma.word.createManyAndReturn({
      data: batch.map((w) => ({
        wordListId: wordList.id,
        word: w.word,
        phonetic: w.phonetic || null,
        definition: w.definition,
      })),
      select: { id: true },
    });
    wordIds.push(...created.map((r) => r.id));
  }

  // Create units (10 words each)
  const unitCount = Math.ceil(words.length / WORDS_PER_UNIT);
  const units = await prisma.unit.createManyAndReturn({
    data: Array.from({ length: unitCount }, (_, i) => ({
      wordListId: wordList.id,
      name: `Unit ${i + 1}`,
      order: i + 1,
    })),
    select: { id: true },
  });

  // Create unit-word associations
  const unitWordData: { unitId: string; wordId: string; order: number }[] = [];
  for (let i = 0; i < wordIds.length; i++) {
    const unitIndex = Math.floor(i / WORDS_PER_UNIT);
    unitWordData.push({
      unitId: units[unitIndex].id,
      wordId: wordIds[i],
      order: (i % WORDS_PER_UNIT) + 1,
    });
  }

  // Batch create unit-words
  for (let i = 0; i < unitWordData.length; i += BATCH_SIZE) {
    await prisma.unitWord.createMany({
      data: unitWordData.slice(i, i + BATCH_SIZE),
    });
  }

  console.log(
    `  ${config.name}: ${words.length} words, ${unitCount} units ✓`
  );
}

export async function seedCocaWordLists(prisma: PrismaClient) {
  console.log("Seeding COCA word lists...");
  const allWords = parseCocaExcel();
  console.log(`  Parsed ${allWords.length} words from COCA Excel.`);

  for (const config of WORD_LIST_CONFIGS) {
    const words = filterAndDedup(allWords, config.tag);
    await prisma.$transaction(
      async (tx) => {
        await seedOneWordList(tx as unknown as PrismaClient, config, words);
      },
      { timeout: 120_000 }
    );
  }

  console.log("COCA word lists seeding complete.");
}
