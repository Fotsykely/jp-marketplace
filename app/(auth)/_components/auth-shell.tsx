import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";

export function AuthShell({ title, intro, children, footer }: {
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="page-container grid gap-8 py-10 md:py-16 lg:grid-cols-[1fr_28rem]">
      <div className="hidden flex-col justify-center gap-4 lg:flex">
        <p className="inline-block w-fit border-2 border-ink bg-brand px-3 py-1 text-sm font-bold uppercase tracking-wide">
          Seconde main
        </p>
        <p className="text-6xl font-bold uppercase leading-none tracking-tight">
          Vide ton dressing.
          <br />
          Remplis ton <span className="bg-brand px-2">budget</span>.
        </p>
      </div>
      <Card className="flex flex-col gap-6 p-6 md:p-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold uppercase tracking-tight">{title}</h1>
          {intro ? <div className="text-base text-muted-fg">{intro}</div> : null}
        </div>
        {children}
        <p className="border-t-2 border-ink pt-4 text-base">{footer}</p>
      </Card>
    </div>
  );
}
