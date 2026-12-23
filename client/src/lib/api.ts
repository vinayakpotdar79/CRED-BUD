const OFFLINE = "Can't reach the server. Wait a moment, then try again.";

/** JSON request to our API. Throws an Error whose message can be shown to the user. */
export async function api<T>(path: string, options: { method?: string; body?: unknown; signal?: AbortSignal } = {}): Promise<T> {
  const { body, signal, method = body === undefined ? "GET" : "POST" } = options;
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      signal,
      ...(body !== undefined && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error(OFFLINE);
  }
  if (response.status === 204) return undefined as T;

  const json = await response.json().catch(() => null);
  if (!response.ok || json === null) {
    const detail = json?.details?.[0];
    throw new Error(detail?.message ?? json?.error ?? OFFLINE);
  }
  return json as T;
}
