export const XP_RULES = {
  COMPLETE_LEARNING_UNIT: 10,
  DICTATION_PER_CORRECT: 2,
  DICTATION_PERFECT: 20,
  TRANSLATION_PER_CORRECT: 3,
  TRANSLATION_PERFECT: 25,
  DAILY_REVIEW_PER_WORD: 1,
  DAILY_LOGIN: 5,
};

export function calculateTestXP(
  type: "DICTATION" | "TRANSLATION",
  correct: number,
  total: number
): number {
  let xp = 0;
  if (type === "DICTATION") {
    xp = correct * XP_RULES.DICTATION_PER_CORRECT;
    if (correct === total) xp += XP_RULES.DICTATION_PERFECT;
  } else {
    xp = correct * XP_RULES.TRANSLATION_PER_CORRECT;
    if (correct === total) xp += XP_RULES.TRANSLATION_PERFECT;
  }
  return xp;
}
