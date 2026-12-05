import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";

const MAX_AUDIO_BYTES = 20 * 1024 * 1024;

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function createSupabaseFetch(publishableKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );
    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }
    if (
      (publishableKey.startsWith("sb_publishable_") || publishableKey.startsWith("sb_secret_")) &&
      headers.get("Authorization") === `Bearer ${publishableKey}`
    ) {
      headers.delete("Authorization");
    }
    headers.set("apikey", publishableKey);
    return fetch(input, { ...init, headers });
  };
}

/** Signed-in only: turns a recorded spoken answer (WAV) into text. */
async function handle(request: Request): Promise<Response> {
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!token || !url || !key) return json(401, { error: "Please sign in to use voice answers." });

  const authClient = createClient(url, key, {
    global: {
      fetch: createSupabaseFetch(key),
      headers: { Authorization: `Bearer ${token}` },
    },
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
  const { data: claims, error: authError } = await authClient.auth.getClaims(token);
  if (authError || !claims?.claims?.sub)
    return json(401, { error: "Please sign in to use voice answers." });

  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_AUDIO_BYTES)
    return json(413, { error: "That recording is too long. Keep answers under 5 minutes." });

  let file: File | null = null;
  try {
    const form = await request.formData();
    const candidate = form.get("file");
    file = candidate instanceof File ? candidate : null;
  } catch {
    return json(400, { error: "Could not read the recording." });
  }
  if (!file || file.size < 2048) return json(400, { error: "The recording was empty. Please record again." });
  if (file.size > MAX_AUDIO_BYTES)
    return json(413, { error: "That recording is too long. Keep answers under 5 minutes." });
  if (!file.type.startsWith("audio/")) return json(400, { error: "Unsupported recording format." });

  const { transcribeAudio, AiError } = await import("@/lib/ai/gateway.server");
  try {
    const text = await transcribeAudio(file, request.signal);
    return json(200, { text });
  } catch (error) {
    if (request.signal.aborted) return json(499, { error: "Cancelled" });
    if (error instanceof AiError) return json(error.status, { error: error.message });
    console.error("transcribe route failed");
    return json(500, { error: "Voice answers are unavailable right now." });
  }
}

export const Route = createFileRoute("/api/transcribe")({
  server: { handlers: { POST: ({ request }) => handle(request) } },
});