"use client";

import { useEffect, useState } from "react";
import { api } from "./api";

const DEBOUNCE_MS = 200;

/**
 * GET when `body` is undefined, otherwise POST. Pass `null` to skip.
 * The last good response stays on screen while a new one loads.
 */
export function useApi<T>(path: string, body?: unknown) {
  const payload = body === undefined ? undefined : JSON.stringify(body);
  const [result, setResult] = useState<{ data?: T; error?: string }>({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (payload === "null") return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setResult({ data: await api<T>(path, { signal: controller.signal, body: payload && JSON.parse(payload) }) });
      } catch (error) {
        if (!controller.signal.aborted) setResult((previous) => ({ ...previous, error: (error as Error).message }));
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [path, payload, attempt]);

  return { ...result, retry: () => setAttempt((n) => n + 1) };
}
