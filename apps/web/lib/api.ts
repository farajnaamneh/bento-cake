// How the web app talks to the API.
//
// The browser always calls same-origin `/api/...`; next.config.ts forwards it to the API server.
// That keeps the admin session cookie first-party on Render, where web and API have different hosts.
// Server components call the API directly at API_INTERNAL_URL.

type Schema<T> = { parse: (data: unknown) => T };

const DEFAULT_API = "http://localhost:4000";

export function apiUrl(path: `/${string}`): string {
  if (typeof window === "undefined") {
    return `${process.env.API_INTERNAL_URL || DEFAULT_API}/api${path}`;
  }
  return `/api${path}`;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
  }
}

/** Fetch JSON from the API and validate it with a schema from @bento/shared. */
export async function apiFetch<T>(path: `/${string}`, schema: Schema<T>, init?: RequestInit): Promise<T> {
  const res = await fetch(apiUrl(path), {
    ...init,
    headers: { "content-type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const code =
      body && typeof body === "object" && "error" in body && typeof body.error === "string"
        ? body.error
        : "request_failed";
    throw new ApiError(res.status, code);
  }
  return schema.parse(body);
}
