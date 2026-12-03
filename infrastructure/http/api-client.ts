import "server-only";

import type { ZodType } from "zod";

import { UpstreamError } from "@/domain/shared/errors";
import { getConfig } from "@/infrastructure/config";
import {
  SERVICE_UNAVAILABLE,
  mapProblemToDomainError,
  type ProblemDetails,
} from "./problem-details";

type QueryValue = string | number | boolean | undefined | null;

type ApiRequest<T> = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  /** Chemin sous `/api`, ex. `/items`. */
  path: string;
  query?: Record<string, QueryValue>;
  /** JWT de l'utilisateur ; absent pour les lectures publiques. */
  token?: string;
  json?: unknown;
  formData?: FormData;
  /** Schéma de la réponse ; sans schéma, aucun corps n'est attendu (204). */
  schema?: ZodType<T>;
};

function buildUrl(path: string, query: ApiRequest<unknown>["query"]): URL {
  const url = new URL(`/api${path}`, getConfig().apiBaseUrl);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === undefined || value === null || value === "") continue;
    url.searchParams.set(key, String(value));
  }
  return url;
}

async function readProblem(response: Response): Promise<ProblemDetails | undefined> {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("json")) return undefined;
  try {
    return (await response.json()) as ProblemDetails;
  } catch {
    return undefined;
  }
}

/** Appel unique vers l'API : ajoute le Bearer, valide la réponse (zod), traduit les erreurs en erreurs métier. */
export async function apiRequest<T = void>(request: ApiRequest<T>): Promise<T> {
  const headers = new Headers({ Accept: "application/json" });
  if (request.token) headers.set("Authorization", `Bearer ${request.token}`);

  let body: BodyInit | undefined;
  if (request.formData) {
    body = request.formData;
  } else if (request.json !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(request.json);
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(request.path, request.query), {
      method: request.method ?? "GET",
      headers,
      body,
    });
  } catch {
    throw new UpstreamError(SERVICE_UNAVAILABLE);
  }

  if (!response.ok) {
    throw mapProblemToDomainError(response.status, await readProblem(response));
  }

  if (!request.schema) return undefined as T;

  const parsed = request.schema.safeParse(await response.json().catch(() => undefined));
  if (!parsed.success) {
    console.error(`Réponse inattendue de l'API (${request.method ?? "GET"} ${request.path})`, parsed.error.issues);
    throw new UpstreamError(SERVICE_UNAVAILABLE);
  }
  return parsed.data;
}
