/**
 * The only module that calls fetch. Hooks use it; components never do.
 * @module api/client
 */

/** Error thrown for any non-2xx response, carrying the server's error body. */
export class ApiError extends Error {
  /**
   * @param {number} status
   * @param {{ code?: string, message?: string, fields?: Record<string, string> }} body
   */
  constructor(status, body) {
    super(body?.message ?? `Request failed with ${status}`);
    this.status = status;
    this.code = body?.code;
    this.fields = body?.fields;
  }
}

/**
 * POSTs JSON and returns the parsed response.
 * @param {string} path e.g. "/api/signup"
 * @param {unknown} body
 * @returns {Promise<any>}
 * @throws {ApiError} on a non-2xx response
 */
export async function postJson(path, body) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data?.error);
  return data;
}
