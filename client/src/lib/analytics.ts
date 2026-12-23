import type { PostHog } from "posthog-js";

/**
 * Usage tracking. Only the event names and fixed labels below are ever sent.
 * Scores, amounts, card names and emails must never be added here.
 */
interface Events {
  sample_opened: { sample: string };
  setup_step_done: { step: number };
  numbers_saved: { first_time: boolean };
  plan_viewed: { kind: "sample" | "own" };
  budget_set: { kind: "sample" | "own" };
  step_done: { kind: "sample" | "own"; step: string };
  plan_explained: { language: "en" | "hi" };
  calendar_added: Record<string, never>;
  letter_copied: { type: "rate-reduction" | "dispute" };
  dispute_saved: Record<string, never>;
  report_pdf_read: { result: "ok" | "needs-password" | "wrong-password" | "no-text" | "unknown-layout" | "not-readable" };
  report_checked: { way: "questions" | "pdf" };
  account_saved: Record<string, never>;
}

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";
const OPT_OUT = "scoretosavings:tracking-off";

let client: Promise<PostHog> | null = null;

export const trackingConfigured = Boolean(KEY);

export function isTrackingOff(): boolean {
  try {
    return localStorage.getItem(OPT_OUT) === "1";
  } catch {
    return true;
  }
}

function load(): Promise<PostHog> | null {
  if (!KEY || typeof window === "undefined" || isTrackingOff()) return null;
  client ??= import("posthog-js").then(({ default: posthog }) => {
    posthog.init(KEY, {
      api_host: HOST,
      person_profiles: "identified_only",
      capture_pageview: "history_change",
      // Clicked text can contain amounts, so nothing is captured automatically.
      autocapture: false,
      rageclick: false,
      capture_heatmaps: false,
      capture_dead_clicks: false,
      disable_surveys: true,
      session_recording: { maskAllInputs: true, maskTextSelector: "*", blockSelector: "[data-private]" },
    });
    return posthog;
  });
  return client;
}

export const startTracking = () => void load();

export function track<Name extends keyof Events>(name: Name, properties: Events[Name]) {
  void load()?.then((posthog) => posthog.capture(name, properties));
}

export async function setTrackingOff(off: boolean) {
  localStorage.setItem(OPT_OUT, off ? "1" : "0");
  const posthog = await (off ? client : load());
  if (off) {
    posthog?.stopSessionRecording();
    posthog?.opt_out_capturing();
  } else if (posthog?.has_opted_out_capturing()) {
    posthog.opt_in_capturing();
    posthog.startSessionRecording();
  }
}

/** Calls back with the variant of an experiment once PostHog has answered. */
export function onVariant(flag: string, callback: (variant: string) => void): () => void {
  let stop: (() => void) | undefined;
  let cancelled = false;
  void load()?.then((posthog) => {
    if (cancelled) return;
    stop = posthog.onFeatureFlags(() => {
      const variant = posthog.getFeatureFlag(flag);
      if (typeof variant === "string") callback(variant);
    });
  });
  return () => {
    cancelled = true;
    stop?.();
  };
}
