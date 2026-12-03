/**
 * Valide un chemin de retour (`?next=`) : uniquement un chemin interne, jamais une URL externe.
 * Refuse `//evil.com`, `/\evil.com`, `https://…`, `javascript:` et les caractères de contrôle.
 */
export function safeRedirectPath(next: string | null | undefined, fallback = "/"): string {
  if (!next) return fallback;
  if (!next.startsWith("/")) return fallback;
  if (next.startsWith("//") || next.startsWith("/\\")) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(next)) return fallback;
  return next;
}
