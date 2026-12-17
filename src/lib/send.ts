export type SendResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fields?: Record<string, string> };

/** Posts JSON and always comes back with something that can be shown to the person. */
export async function send<T = unknown>(url: string, body: unknown): Promise<SendResult<T>> {
  try {
    const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await response.json().catch(() => ({}));
    if (response.ok) return { ok: true, data };
    return {
      ok: false,
      fields: data.fields,
      error: data.error ?? (data.fields ? "Fix the details marked above." : "Something went wrong on our side. Try again in a minute."),
    };
  } catch {
    return { ok: false, error: "No connection. Check your internet and try again." };
  }
}
