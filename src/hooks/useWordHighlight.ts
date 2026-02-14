"use client";

import { useCallback, useState } from "react";

export interface WordToken {
  text: string;
  startIndex: number;
  endIndex: number;
}

export function useWordHighlight(sentence: string) {
  const [activeIndex, setActiveIndex] = useState(-1);

  // 将句子拆分为单词 token，保留位置信息
  const tokens: WordToken[] = [];
  const regex = /\S+/g;
  let match;
  while ((match = regex.exec(sentence)) !== null) {
    tokens.push({
      text: match[0],
      startIndex: match.index,
      endIndex: match.index + match[0].length,
    });
  }

  const handleBoundary = useCallback(
    (charIndex: number) => {
      // 找到 charIndex 所在的单词
      const idx = tokens.findIndex(
        (t) => charIndex >= t.startIndex && charIndex < t.endIndex
      );
      if (idx !== -1) {
        setActiveIndex(idx);
      }
    },
    [tokens]
  );

  const reset = useCallback(() => setActiveIndex(-1), []);

  return { tokens, activeIndex, handleBoundary, reset };
}
