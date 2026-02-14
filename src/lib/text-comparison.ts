/**
 * 文本比较工具：用于听写测验的答案比对
 */

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function compareWords(input: string, answer: string): boolean {
  return normalizeText(input) === normalizeText(answer);
}

export interface SentenceCompareResult {
  score: number;
  total: number;
  errors: Array<{
    index: number;
    expected: string;
    actual: string | null;
  }>;
}

export function compareSentence(
  input: string,
  answer: string
): SentenceCompareResult {
  const inputWords = normalizeText(input).split(" ").filter(Boolean);
  const answerWords = normalizeText(answer).split(" ").filter(Boolean);

  const total = answerWords.length;
  let correct = 0;
  const errors: SentenceCompareResult["errors"] = [];

  answerWords.forEach((expected, i) => {
    const actual = inputWords[i] || null;
    if (actual && normalizeText(actual) === normalizeText(expected)) {
      correct++;
    } else {
      errors.push({ index: i, expected, actual });
    }
  });

  // 多出的单词也算错误
  for (let i = answerWords.length; i < inputWords.length; i++) {
    errors.push({ index: i, expected: "", actual: inputWords[i] });
  }

  return { score: correct, total, errors };
}
