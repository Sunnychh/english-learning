"use client";

import { useState, useCallback, useRef } from "react";

interface LookupResult {
  found: boolean;
  word: string;
  phonetic?: string | null;
  definition?: string;
}

interface ActiveLookup {
  result: LookupResult;
  anchorRect: DOMRect;
}

const cache = new Map<string, LookupResult>();

export function useWordLookup() {
  const [activeLookup, setActiveLookup] = useState<ActiveLookup | null>(null);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const lookup = useCallback(async (word: string, anchorRect: DOMRect, sentence?: string) => {
    const normalized = word.replace(/[^a-zA-Z'-]/g, "").toLowerCase();
    if (!normalized) return;

    // Check client cache
    const cached = cache.get(normalized);
    if (cached) {
      setActiveLookup({ result: cached, anchorRect });
      return;
    }

    // Abort previous in-flight request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    try {
      const params = new URLSearchParams({ word: normalized });
      if (sentence) params.set("sentence", sentence);
      const res = await fetch(`/api/words/lookup?${params}`, {
        signal: controller.signal,
      });
      if (!res.ok) return;
      const result: LookupResult = await res.json();
      cache.set(normalized, result);
      setActiveLookup({ result, anchorRect });
    } catch {
      // aborted or network error
    } finally {
      setLoading(false);
    }
  }, []);

  const closeLookup = useCallback(() => {
    setActiveLookup(null);
  }, []);

  return { activeLookup, loading, lookup, closeLookup };
}
