import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide whitespace-nowrap",
  {
    variants: {
      variant: {
        brand: "bg-brand text-ink",
        ink: "bg-ink text-brand",
        outline: "bg-paper text-ink",
        muted: "border-muted-fg bg-muted text-ink",
        strike: "bg-paper text-ink line-through",
        mutedStrike: "border-muted-fg bg-muted text-ink line-through",
      },
    },
    defaultVariants: { variant: "outline" },
  },
);

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
