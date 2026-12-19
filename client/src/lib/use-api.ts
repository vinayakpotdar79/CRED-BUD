"use client";

import { useEffect, useState } from "react";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const DEBOUNCE_MS = 250;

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
        const response = await fetch(`${BASE}${path}`, {
          signal: controller.signal,
          ...(payload && { method: "POST", headers: { "Content-Type": "application/json" }, body: payload }),
        });
        const json = await response.json();
        if (!response.ok) {
          const detail = json.details?.[0];
          throw new Error(detail ? `${detail.field}: ${detail.message}` : json.error);
        }
        setResult({ data: json as T });
      } catch (error) {
        if (controller.signal.aborted) return;
        const offline = error instanceof TypeError;
        setResult((previous) => ({
          data: previous.data,
          error: offline ? "Can't reach the server. Check that it is running, then try again." : (error as Error).message,
        }));
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [path, payload, attempt]);

  return { ...result, retry: () => setAttempt((n) => n + 1) };
}
