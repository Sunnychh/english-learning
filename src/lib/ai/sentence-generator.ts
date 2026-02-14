import { chatCompletion } from "./volcengine";

type Level = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

const levelPrompts: Record<Level, string> = {
  BEGINNER:
    "Generate a simple English sentence (8-12 words) using the given word. Use basic grammar and common vocabulary.",
  INTERMEDIATE:
    "Generate a compound or complex English sentence (12-18 words) using the given word. Include subordinate clauses or phrasal structures.",
  ADVANCED:
    "Generate a sophisticated English sentence (15-25 words) using the given word. Use academic or formal style with complex structures.",
};

interface GeneratedSentence {
  english: string;
  chinese: string;
}

export async function generateSentence(
  word: string,
  definition: string,
  level: Level
): Promise<GeneratedSentence> {
  const prompt = levelPrompts[level];

  try {
    const response = await chatCompletion([
      {
        role: "system",
        content: `You are an English teacher. ${prompt}
Return ONLY a JSON object with "english" and "chinese" fields. The "chinese" field should be the Chinese translation of the English sentence.
Example: {"english": "The cat sits on the mat.", "chinese": "猫坐在垫子上。"}`,
      },
      {
        role: "user",
        content: `Word: "${word}" (meaning: ${definition})`,
      },
    ]);

    // 尝试解析 JSON
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed.english && parsed.chinese) {
        return parsed;
      }
    }

    throw new Error("Invalid AI response format");
  } catch {
    // 降级：使用模板生成兜底例句
    return generateFallbackSentence(word, definition);
  }
}

export function generateFallbackSentence(
  word: string,
  definition: string
): GeneratedSentence {
  const templates = [
    {
      english: `I need to learn the word "${word}" for my exam.`,
      chinese: `我需要为考试学习"${word}"这个词。`,
    },
    {
      english: `The teacher explained the meaning of "${word}" to the class.`,
      chinese: `老师向全班解释了"${word}"的含义。`,
    },
    {
      english: `Can you use "${word}" in a sentence?`,
      chinese: `你能用"${word}"造个句子吗？`,
    },
    {
      english: `"${word}" means ${definition} in Chinese.`,
      chinese: `"${word}"在中文里的意思是${definition}。`,
    },
  ];

  return templates[Math.floor(Math.random() * templates.length)];
}
