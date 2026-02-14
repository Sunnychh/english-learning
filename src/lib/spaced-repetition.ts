/**
 * SM-2 间隔重复算法
 * quality: 回答质量 0-5
 * 0 - 完全忘记
 * 1 - 错误，但看到答案后想起
 * 2 - 错误，但感觉快想起来了
 * 3 - 正确，但很费力
 * 4 - 正确，比较轻松
 * 5 - 正确，非常简单
 */

export interface SM2Input {
  quality: number;
  easeFactor: number;
  interval: number;
  repetitions: number;
}

export interface SM2Output {
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReviewAt: Date;
}

export function calculateSM2(input: SM2Input): SM2Output {
  const { quality, easeFactor: prevEF, interval: prevInterval, repetitions: prevRep } = input;
  const now = new Date();

  let newEF = prevEF;
  let newInterval: number;
  let newRep: number;

  if (quality < 3) {
    // 答错：重置间隔
    newInterval = 1;
    newRep = 0;
  } else {
    // 答对
    newRep = prevRep + 1;
    if (newRep === 1) {
      newInterval = 1;
    } else if (newRep === 2) {
      newInterval = 6;
    } else {
      newInterval = Math.round(prevInterval * prevEF);
    }
  }

  // 更新 easeFactor
  newEF = prevEF + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (newEF < 1.3) newEF = 1.3;

  const nextReviewAt = new Date(now.getTime() + newInterval * 24 * 60 * 60 * 1000);

  return {
    easeFactor: Math.round(newEF * 100) / 100,
    interval: newInterval,
    repetitions: newRep,
    nextReviewAt,
  };
}
