"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

/** Toasts noir/blanc à bordure épaisse ; l'erreur passe en rouge sur fond blanc. */
function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="light"
      position="bottom-right"
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-[min(24rem,calc(100vw-2rem))] items-start gap-3 border-2 border-ink bg-paper p-4 text-sm font-bold text-ink shadow-brutal",
          success: "bg-ink text-brand",
          error: "border-danger text-danger",
          title: "text-sm font-bold",
          description: "font-medium",
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
