import type { ReactNode } from "react";

export function SectionHeading({
  title,
  action,
  id,
  as: Tag = "h2",
}: {
  title: string;
  action?: ReactNode;
  id?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-3">
      <Tag id={id} className="text-3xl font-bold uppercase tracking-tight md:text-4xl">{title}</Tag>
      {action}
    </div>
  );
}
