"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface UseTTSOptions {
  rate?: number;
  accent?: "en-US" | "en-GB";
  onBoundary?: (charIndex: number) => void;
  onEnd?: () => void;
}

// 按质量优先级排列的语音名称（越靠前越好）
const PREFERRED_VOICES_US = [
  "Google US English",       // Chrome 高质量
  "Samantha",                // macOS 高质量
  "Ava",                     // macOS 高质量 (Ventura+)
  "Zoe",                     // macOS
  "Microsoft Aria Online",   // Edge
  "Microsoft Jenny Online",  // Edge
  "Alex",                    // macOS 经典
];

const PREFERRED_VOICES_GB = [
  "Google UK English Female", // Chrome 高质量
  "Google UK English Male",
  "Daniel",                   // macOS
  "Kate",                     // macOS
  "Microsoft Sonia Online",   // Edge
];

// 全局语音缓存，避免重复查找
let cachedBestVoice: Record<string, SpeechSynthesisVoice | null> = {};
let voicesLoaded = false;

function selectBestVoice(accent: string): SpeechSynthesisVoice | null {
  if (cachedBestVoice[accent] !== undefined) return cachedBestVoice[accent];

  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  const preferred = accent === "en-GB" ? PREFERRED_VOICES_GB : PREFERRED_VOICES_US;

  // 1. 按优先列表匹配
  for (const name of preferred) {
    const v = voices.find((v) => v.name === name);
    if (v) {
      cachedBestVoice[accent] = v;
      return v;
    }
  }

  // 2. 优先选择名称中包含 "Enhanced" 或 "Premium" 的语音
  const enhanced = voices.find(
    (v) =>
      v.lang.startsWith(accent) &&
      (v.name.includes("Enhanced") || v.name.includes("Premium"))
  );
  if (enhanced) {
    cachedBestVoice[accent] = enhanced;
    return enhanced;
  }

  // 3. 优先选择非本地（网络）语音（通常质量更好）
  const remote = voices.find(
    (v) => v.lang.startsWith(accent) && !v.localService
  );
  if (remote) {
    cachedBestVoice[accent] = remote;
    return remote;
  }

  // 4. 回退到任何匹配语言的语音
  const fallback = voices.find((v) => v.lang.startsWith(accent));
  cachedBestVoice[accent] = fallback || null;
  return fallback || null;
}

export function useTTS(options: UseTTSOptions = {}) {
  const { rate = 0.9, accent = "en-US", onBoundary, onEnd } = options;
  const [speaking, setSpeaking] = useState(false);
  const [ready, setReady] = useState(voicesLoaded);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // 预加载语音列表
  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        voicesLoaded = true;
        cachedBestVoice = {}; // 刷新缓存
        setReady(true);
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
    };
  }, []);

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
  }, []);

  const speak = useCallback(
    (text: string, overrideRate?: number) => {
      if (typeof window === "undefined" || !window.speechSynthesis) return;

      stop();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = overrideRate ?? rate;
      utterance.lang = accent;
      utterance.pitch = 1;

      const bestVoice = selectBestVoice(accent);
      if (bestVoice) utterance.voice = bestVoice;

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

  return { speak, stop, speaking, ready };
}
