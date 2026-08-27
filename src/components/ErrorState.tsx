import { AlertOctagon } from "lucide-react";

export function ErrorState({ title, description, onRetry }: { title: string; description?: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-veda-red-bg text-veda-red">
        <AlertOctagon className="h-5 w-5" />
      </span>
      <p className="text-sm font-semibold text-foreground">{title}</p>
      {description && <p className="max-w-xs text-xs text-veda-muted">{description}</p>}
      {onRetry && (
        <button onClick={onRetry} className="focus-ring mt-2 rounded-full bg-veda-charcoal px-4 py-2 text-xs font-semibold text-white">
          Try again
        </button>
      )}
    </div>
  );
}
