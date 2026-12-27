const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const TENANT_SLUG =
  process.env.NEXT_PUBLIC_TENANT_SLUG || "ndauwo-safaris";

type ApiOptions = RequestInit & {
  next?: {
    revalidate?: number;
    tags?: string[];
  };
};

/** A rejection from the API, carrying the status so callers can relay it. */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Only a real public API 404 means that a content route does not exist. */
export function isApiNotFound(error: unknown): error is ApiError {
  return error instanceof ApiError && error.status === 404;
}

export async function apiFetch<T>(
  endpoint: string,
  options: ApiOptions = {},
): Promise<T> {
  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...options.headers,
      },
    },
  );

  if (!response.ok) {
    let message = `API request failed: ${response.status}`;

    try {
      const error = await response.json();

      if (error?.detail) {
        message = error.detail;
      }
    } catch {
      // Keep default message.
    }

    throw new ApiError(message, response.status);
  }

  return response.json();
}

export function publicEndpoint(
  resource: string,
  path = "",
) {
  return `/api/v1/public/${TENANT_SLUG}/${resource}${path}`;
}

export {
  API_URL,
  TENANT_SLUG,
};
