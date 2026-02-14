const STOP_WORDS = new Set([
  "a", "an", "the", "is", "am", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "shall", "should",
  "may", "might", "must", "can", "could", "to", "of", "in", "for", "on", "with",
  "at", "by", "from", "as", "into", "through", "during", "before", "after",
  "above", "below", "between", "out", "off", "over", "under", "again", "further",
  "then", "once", "here", "there", "when", "where", "why", "how", "all", "both",
  "each", "few", "more", "most", "other", "some", "such", "no", "nor", "not",
  "only", "own", "same", "so", "than", "too", "very", "just", "because", "but",
  "and", "or", "if", "while", "about", "up", "it", "its", "i", "me", "my",
  "we", "our", "you", "your", "he", "him", "his", "she", "her", "they", "them",
  "their", "this", "that", "these", "those",
]);

function extractKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 0 && !STOP_WORDS.has(w));
}

export interface TranslationScoreResult {
  score: number;
  matchedKeywords: string[];
  missedKeywords: string[];
  hasTargetWord: boolean;
  feedback: string;
}

export function scoreTranslation(
  userAnswer: string,
  referenceEnglish: string,
  targetWord: string
): TranslationScoreResult {
  const refKeywords = extractKeywords(referenceEnglish);
  const userWords = new Set(
    userAnswer
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .split(/\s+/)
      .filter(Boolean)
  );

  const matchedKeywords: string[] = [];
  const missedKeywords: string[] = [];

  for (const kw of refKeywords) {
    if (userWords.has(kw)) {
      matchedKeywords.push(kw);
    } else {
      missedKeywords.push(kw);
    }
  }

  const hasTargetWord = userWords.has(targetWord.toLowerCase());

  let score = 0;
  if (refKeywords.length > 0) {
    score = Math.round((matchedKeywords.length / refKeywords.length) * 100);
  }

  // 目标单词未出现，分数上限 40
  if (!hasTargetWord && score > 40) {
    score = 40;
  }

  let feedback: string;
  if (score >= 90) {
    feedback = "太棒了！翻译非常准确！";
  } else if (score >= 70) {
    feedback = "不错！大部分关键词都用到了。";
  } else if (score >= 50) {
    feedback = "还可以，但遗漏了一些关键词。";
  } else if (!hasTargetWord) {
    feedback = `注意：目标单词 "${targetWord}" 没有在翻译中使用。`;
  } else {
    feedback = "继续加油，多练习翻译表达。";
  }

  return { score, matchedKeywords, missedKeywords, hasTargetWord, feedback };
}
