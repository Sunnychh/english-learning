"use client";

import { useState, useEffect, useCallback } from "react";
import { Volume2, Square, Loader2, RefreshCw, RotateCcw, Check, ArrowRight } from "lucide-react";
import SentencePlayer from "@/components/SentencePlayer";
import { useTTS } from "@/hooks/useTTS";

interface WordData {
  id: string;
  word: string;
  phonetic: string | null;
  definition: string;
  sentence: { english: string; chinese: string } | null;
  status: string;
}

interface WordCardProps {
  word: WordData;
  current: number;
  total: number;
  onNext: () => void;
  isLast: boolean;
}

export default function WordCard({
  word,
  current,
  total,
  onNext,
  isLast,
}: WordCardProps) {
  const { speak, stop, speaking } = useTTS();
  const [sentence, setSentence] = useState(word.sentence);
  const [loadingSentence, setLoadingSentence] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [regenerateError, setRegenerateError] = useState<string | null>(null);

  // Reset sentence and error when word changes
  useEffect(() => {
    setSentence(word.sentence);
    setGenerateError(null);
    setRegenerateError(null);
  }, [word.id, word.sentence]);

  // Generate or regenerate sentence, with retry logic
  const fetchSentence = useCallback(
    async (regenerate = false) => {
      if (loadingSentence) return;
      setLoadingSentence(true);
      setGenerateError(null);
      setRegenerateError(null);

      const setError = (msg: string) => {
        if (regenerate) {
          setRegenerateError(msg);
        } else {
          setGenerateError(msg);
        }
      };

      const MAX_RETRIES = 3;
      for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
        try {
          const res = await fetch("/api/sentences/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ wordId: word.id, regenerate }),
          });

          if (res.ok) {
            const data = await res.json();
            setSentence({ english: data.english, chinese: data.chinese });
            setLoadingSentence(false);
            return;
          }

          // 429: wait and retry
          if (res.status === 429) {
            const retryAfter = parseInt(
              res.headers.get("Retry-After") || "10",
              10
            );
            await new Promise((r) => setTimeout(r, retryAfter * 1000));
            continue;
          }

          // 502: server/AI error — read error message, don't retry (likely config issue)
          if (res.status === 502) {
            const body = await res.json().catch(() => null);
            setError(body?.error || "AI 服务暂不可用");
            setLoadingSentence(false);
            return;
          }

          // Other errors: exponential backoff
          if (attempt < MAX_RETRIES - 1) {
            await new Promise((r) =>
              setTimeout(r, 2000 * Math.pow(2, attempt))
            );
            continue;
          }
        } catch {
          if (attempt < MAX_RETRIES - 1) {
            await new Promise((r) =>
              setTimeout(r, 2000 * Math.pow(2, attempt))
            );
            continue;
          }
        }
      }

      setError("例句生成失败，请稍后重试");
      setLoadingSentence(false);
    },
    [word.id, loadingSentence]
  );

  // Auto-generate on mount when no sentence
  useEffect(() => {
    if (!word.sentence) {
      fetchSentence();
    }
  }, [word.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePronounce = () => {
    if (speaking) {
      stop();
    } else {
      speak(word.word);
    }
  };

  return (
    <div className="flex flex-col items-center">
      {/* 进度 */}
      <div className="mb-6 w-full">
        <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
          <span>
            {current} / {total}
          </span>
          <span>{Math.round((current / total) * 100)}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-gray-200">
          <div
            className="h-2 rounded-full bg-[#58CC02] transition-all duration-300"
            style={{ width: `${(current / total) * 100}%` }}
          />
        </div>
      </div>

      {/* 单词卡 */}
      <div className="w-full rounded-2xl border-2 border-gray-200 bg-white p-8 text-center shadow-sm">
        <div className="flex items-center justify-center gap-3 mb-2">
          <h2 className="text-4xl font-bold text-gray-900">{word.word}</h2>
          <button
            onClick={handlePronounce}
            className={`flex items-center justify-center w-10 h-10 rounded-full transition-colors ${
              speaking
                ? "bg-[#FF4B4B] text-white"
                : "bg-[#E5F4FF] text-[#1CB0F6] hover:bg-[#D0EDFF]"
            }`}
            title="朗读单词"
          >
            {speaking ? <Square className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>
        {word.phonetic && (
          <p className="text-lg text-gray-400 mb-4">{word.phonetic}</p>
        )}
        <p className="text-xl text-gray-700 mb-6">{word.definition}</p>

        {/* 例句 */}
        {sentence ? (
          <div className="mt-4 text-left">
            <SentencePlayer
              english={sentence.english}
              chinese={sentence.chinese}
              targetWord={word.word}
            />
            <div className="mt-2 flex items-center justify-end gap-2">
              {regenerateError && (
                <span className="text-xs text-red-400">{regenerateError}</span>
              )}
              <button
                onClick={() => fetchSentence(true)}
                disabled={loadingSentence}
                className="text-xs text-gray-400 hover:text-[#1CB0F6] transition-colors disabled:opacity-50 flex items-center gap-1"
              >
                {loadingSentence ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" />
                    生成中...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-3 h-3" />
                    换一个例句
                  </>
                )}
              </button>
            </div>
          </div>
        ) : loadingSentence ? (
          <div className="mt-4 flex items-center justify-center gap-2 text-gray-400 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" />
            AI 正在生成例句...
          </div>
        ) : generateError ? (
          <div className="mt-4 flex flex-col items-center gap-2 text-sm">
            <span className="text-gray-400">{generateError}</span>
            <button
              onClick={() => fetchSentence()}
              className="text-[#1CB0F6] hover:underline font-medium flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              重试
            </button>
          </div>
        ) : null}
      </div>

      {/* 下一个按钮 */}
      <button
        onClick={onNext}
        className="mt-6 w-full rounded-xl bg-[#58CC02] py-4 text-lg font-bold text-white hover:bg-[#4CAD02] transition-colors"
      >
        {isLast ? (
          <><Check className="inline w-5 h-5 -mt-0.5" /> 完成学习</>
        ) : (
          <>下一个 <ArrowRight className="inline w-5 h-5 -mt-0.5" /></>
        )}
      </button>
    </div>
  );
}
