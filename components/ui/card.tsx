import * as React from "react";

import { cn } from "@/lib/utils";

function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn("border-2 border-ink bg-paper shadow-brutal", className)}
      {...props}
    />
  );
}

export { Card };
