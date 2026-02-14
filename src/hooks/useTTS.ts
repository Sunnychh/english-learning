"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface UseTTSOptions {
  rate?: number;
  accent?: "en-US" | "en-GB";
  onBoundary?: (charIndex: number) => void;
  onEnd?: () => void;
}

export function useTTS(options: UseTTSOptions = {}) {
  const { rate = 0.9, accent = "en-US", onBoundary, onEnd } = options;
  const [speaking, setSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !window.speechSynthesis) return;

      stop();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = rate;
      utterance.lang = accent;

      // 尝试选择匹配的语音
      const voices = window.speechSynthesis.getVoices();
      const matchedVoice = voices.find((v) => v.lang.startsWith(accent));
      if (matchedVoice) utterance.voice = matchedVoice;

      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => {
        setSpeaking(false);
        onEnd?.();
      };
      utterance.onerror = () => setSpeaking(false);

      if (onBoundary) {
        utterance.onboundary = (event) => {
          if (event.name === "word") {
            onBoundary(event.charIndex);
          }
        };
      }

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    },
    [rate, accent, onBoundary, onEnd, stop]
  );

  useEffect(() => {
    return () => stop();
  }, [stop]);

  return { speak, stop, speaking };
}
