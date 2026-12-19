import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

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

export const Loading = ({ className = "h-64" }: { className?: string }) => <Skeleton className={`w-full ${className}`} />;
