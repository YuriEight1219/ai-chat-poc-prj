import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { streamText } from "ai";

const gemini = createGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: process.env.GEMINI_API_BASE_URL,
});
const defaultModelId =
  process.env.GEMINI_MODEL ?? "gemini-1.5-flash-002";

export async function POST(request: Request) {
  if (!process.env.GEMINI_API_KEY) {
    return new Response(
      JSON.stringify({
        error: "GEMINI_API_KEY is not set on the server.",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  const { messages } = (await request.json()) ?? {};

  if (!Array.isArray(messages)) {
    return new Response(
      JSON.stringify({
        error: "Request body must contain a messages array.",
      }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  const systemPrompt = "You are an AI assistant helping with product demos.";

  const modelMessages = messages
      .filter(
        (message): message is {
          role: "user" | "assistant";
          parts?: Array<{ type: string; text?: string }>;
        } => message?.role === "user" || message?.role === "assistant",
      )
      .map((message) => {
        const text =
          message.parts
            ?.filter(
              (part): part is { type: "text"; text: string } =>
                part?.type === "text" && typeof part.text === "string",
            )
            .map((part) => part.text)
            .join("\n")
            .trim() ?? "";

        return {
          role: message.role,
          content: text,
        };
      })
      .filter((message): message is { role: "user" | "assistant"; content: string } =>
        Boolean(message.content),
      );

  if (modelMessages.length === 0 || modelMessages[0].role !== "user") {
    modelMessages.unshift({
      role: "user",
      content: systemPrompt,
    });
  } else if (modelMessages[0]?.content) {
    modelMessages[0] = {
      ...modelMessages[0],
      content: `${systemPrompt}\n\n${modelMessages[0].content}`.trim(),
    };
  }

  const result = streamText({
    model: gemini(defaultModelId),
    messages: modelMessages,
  });

  return result.toUIMessageStreamResponse();
}
