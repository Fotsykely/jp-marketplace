import { timeLeft } from "@/domain/reservations/reservation-rules";
import { formatTimeLeft } from "@/lib/format";

/** « Il reste 47 h 05 » ; `now` est passé par la page (rendu après l'accès à la session, donc dynamique). */
export function TimeLeftText({ expiresAt, now }: { expiresAt: string; now: Date }) {
  const left = timeLeft(expiresAt, now);
  return left.expired ? <>délai dépassé</> : <>il reste {formatTimeLeft(left)}</>;
}
