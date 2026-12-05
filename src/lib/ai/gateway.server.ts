import { GatewayError, transcribeAudioStream } from "@lovable.dev/ai-gateway";

export const TRANSCRIBE_MODEL = "openai/gpt-transcribe" as const;

/** An error whose message is safe to show in the app. */
export class AiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "AiError";
  }
}

export function friendlyAiMessage(status: number): string {
  if (status === 429) return "Voice answers are busy right now. Wait a minute and try again.";
  if (status === 402)
    return "Your workspace has used up its AI credits. Add credits in workspace settings to keep using voice answers.";
  if (status === 403) return "AI access is blocked for this workspace right now.";
  if (status === 401) return "AI is not set up for this app yet.";
  if (status === 400) return "That recording could not be processed. Please record again.";
  return "Voice answers are unavailable right now. Please try again shortly.";
}

function safeStatus(error: GatewayError): number {
  if (error.httpStatus) return error.httpStatus;
  if (error.code === "payment_required") return 402;
  if (error.code === "rate_limited") return 429;
  if (error.code === "permission_denied") return 403;
  if (error.code === "configuration_error" || error.code === "authentication_error") return 401;
  if (error.code === "request_rejected") return 400;
  return 502;
}

/** Sends a complete recording through the managed gateway and returns its transcript. */
export async function transcribeAudio(file: File, signal?: AbortSignal): Promise<string> {
  try {
    const stream = await transcribeAudioStream(
      {
        model: TRANSCRIBE_MODEL,
        file,
        response_format: "json",
        languages: ["en"],
        prompt:
          "Indian English speaker answering a software engineering interview: Java, Spring Boot, MySQL, React, Tixify, Sheti Bandhu.",
      },
      signal ? { signal } : {},
    );

    let text = "";
    let finalText: string | null = null;
    for await (const event of stream) {
      if (event.type === "transcript.text.delta") text += event.delta;
      if (event.type === "transcript.text.done") finalText = event.text;
    }
    return (finalText ?? text).trim();
  } catch (error) {
    if (error instanceof GatewayError) {
      const status = safeStatus(error);
      console.error("Transcription request failed", {
        code: error.code,
        status,
        requestId: error.ids?.requestId,
      });
      throw new AiError(friendlyAiMessage(status), status);
    }
    throw error;
  }
}