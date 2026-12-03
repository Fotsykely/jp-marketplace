import type { Metadata } from "next";
import { Suspense } from "react";

import { CreateListingForm } from "@/app/_components/listing/listing-form";
import { SectionHeading } from "@/components/item/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategoryCatalog } from "@/infrastructure/container/catalog";
import { requireSession } from "@/lib/current-user";

export const metadata: Metadata = {
  title: "Vendre un article",
  robots: { index: false, follow: false },
};

export default function SellPage() {
  return (
    <div className="page-container max-w-3xl py-8 md:py-12">
      <SectionHeading as="h1" title="Vendre un article" />
      <Suspense fallback={<Skeleton className="h-[40rem] w-full" />}>
        <SellForm />
      </Suspense>
    </div>
  );
}

async function SellForm() {
  await requireSession("/vendre");
  const { tree } = await getCategoryCatalog();
  return (
    <div className="border-2 border-ink bg-paper p-5 shadow-brutal md:p-8">
      <CreateListingForm categories={tree} />
    </div>
  );
}
