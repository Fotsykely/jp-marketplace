import * as React from "react";

import { cn } from "@/lib/utils";

export const fieldControlClass = [
  "w-full border-2 border-ink bg-paper px-3 text-base text-ink shadow-brutal-sm",
  "placeholder:text-muted-fg",
  "transition-shadow duration-120 focus-visible:shadow-brutal",
  "aria-invalid:border-danger",
  "disabled:border-muted-fg disabled:bg-muted disabled:text-muted-fg disabled:shadow-none",
].join(" ");

function Input({ className, type = "text", ...props }: React.ComponentProps<"input">) {
  return (
    <input
      data-slot="input"
      type={type}
      className={cn(fieldControlClass, "h-11", className)}
      {...props}
    />
  );
}

export { Input };
