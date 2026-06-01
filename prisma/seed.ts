import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import ieltsData from "../src/data/ielts-core.json";
import { seedCocaWordLists } from "./seed-coca";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function seedIelts(prisma: PrismaClient) {
  const existing = await prisma.wordList.findFirst({
    where: { name: ieltsData.name, isBuiltin: true },
  });

  if (existing) {
    console.log("IELTS word list already exists, skipping.");
    return;
  }

  const wordList = await prisma.wordList.create({
    data: {
      name: ieltsData.name,
      description: ieltsData.description,
      isBuiltin: true,
      createdById: null,
    },
  });

  for (let unitIdx = 0; unitIdx < ieltsData.units.length; unitIdx++) {
    const unitData = ieltsData.units[unitIdx];

    const unit = await prisma.unit.create({
      data: {
        wordListId: wordList.id,
        name: unitData.name,
        order: unitIdx + 1,
      },
    });

    for (let wordIdx = 0; wordIdx < unitData.words.length; wordIdx++) {
      const w = unitData.words[wordIdx];

      const word = await prisma.word.create({
        data: {
          wordListId: wordList.id,
          word: w.word,
          phonetic: w.phonetic,
          definition: w.definition,
        },
      });

      await prisma.unitWord.create({
        data: {
          unitId: unit.id,
          wordId: word.id,
          order: wordIdx + 1,
        },
      });

      await prisma.sentence.create({
        data: {
          wordId: word.id,
          english: w.sentence.en,
          chinese: w.sentence.zh,
          source: "PRESET",
        },
      });
    }
  }

  console.log(
    `IELTS word list seeded: ${ieltsData.units.length} units, ${ieltsData.units.reduce((sum, u) => sum + u.words.length, 0)} words.`
  );
}

async function main() {
  await seedIelts(prisma);
  await seedCocaWordLists(prisma);
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
