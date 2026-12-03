import type { ReactNode } from "react";

import { SectionHeading } from "@/components/item/section-heading";

/** Cadre commun des pages « Mon compte ». */
export function AccountPage({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="page-container py-8 md:py-12">
      <SectionHeading as="h1" title={title} action={action} />
      {children}
    </div>
  );
}
