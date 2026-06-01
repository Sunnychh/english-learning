import { chatCompletion } from "./volcengine";

type Level = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

const levelConstraints: Record<Level, string> = {
  BEGINNER:
    "Use simple grammar (SVO structure) and common everyday vocabulary. Keep the sentence 6-10 words.",
  INTERMEDIATE:
    "Use compound or complex sentences with subordinate clauses. Keep the sentence 8-14 words.",
  ADVANCED:
    "Use sophisticated, academic-style language with complex structures. Keep the sentence 10-18 words.",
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
  const constraint = levelConstraints[level];

  const response = await chatCompletion([
    {
      role: "system",
      content: `You are an English example-sentence generator for Chinese learners.

Rules:
1. The sentence MUST use the word "${word}" with the meaning "${definition}". The word must appear naturally in context demonstrating its actual meaning — NOT in a meta-reference like "the word X means..." or "can you use X".
2. ${constraint}
3. The sentence should depict a realistic, vivid scenario so the learner can infer the word's meaning from context.
4. Return ONLY a JSON object: {"english": "...", "chinese": "..."}
   - "english": the example sentence
   - "chinese": natural Chinese translation`,
    },
    {
      role: "user",
      content: `Generate an example sentence for: ${word} (${definition})`,
    },
  ]);

  const jsonMatch = response.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    const parsed = JSON.parse(jsonMatch[0]);
    if (parsed.english && parsed.chinese) {
      return parsed;
    }
  }

  throw new Error("Invalid AI response format");
}
