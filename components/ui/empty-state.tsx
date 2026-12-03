import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 border-2 border-dashed border-ink bg-muted px-6 py-12 text-center",
        className,
      )}
    >
      <h2 className="text-xl font-bold uppercase tracking-tight">{title}</h2>
      {description ? <p className="max-w-md text-base text-muted-fg">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
