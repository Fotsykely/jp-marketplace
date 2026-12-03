import { TriangleAlert } from "lucide-react";

/** Erreur locale à une section : le reste de la page reste utilisable. */
export function InlineError({ message }: { message: string }) {
  return (
    <p role="alert" className="flex items-start gap-3 border-2 border-danger bg-paper p-4 text-base font-bold text-danger">
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      {message}
    </p>
  );
}
