"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const SLOW_AFTER_MS = 4000;

export function ApiError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-destructive/40 bg-card p-4">
      <p className="text-destructive">{message}</p>
      <Button variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

/** Explains itself if the server takes long, for example when a free host wakes up. */
export function Loading({ className = "h-64" }: { className?: string }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div role="status">
      <span className="sr-only">Loading</span>
      {slow && <p className="mb-3 rounded-xl border bg-card p-4 text-foreground">Starting the server. This can take up to a minute after a quiet period.</p>}
      <Skeleton className={`w-full rounded-2xl ${className}`} />
    </div>
  );
}
