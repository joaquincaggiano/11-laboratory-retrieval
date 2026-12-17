import { client, MODEL } from "../config/config.js";

export type Usage = { inputTokens: number; outputTokens: number };

type JsonSchema = { name: string; schema: Record<string, unknown> };

/**
 * Una llamada al modelo. Con `jsonSchema` pide salida estructurada
 * (el modelo debe responder con JSON que cumpla el esquema).
 */
export async function llm(
  system: string,
  user: string,
  opts: { jsonSchema?: JsonSchema } = {},
): Promise<{ text: string; usage: Usage }> {
  const response = await client.chat.completions.create({
    model: MODEL,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    ...(opts.jsonSchema && {
      response_format: {
        type: "json_schema",
        json_schema: { ...opts.jsonSchema, strict: true },
      },
    }),
  });
  return {
    text: response.choices[0].message.content ?? "",
    usage: {
      inputTokens: response.usage?.prompt_tokens ?? 0,
      outputTokens: response.usage?.completion_tokens ?? 0,
    },
  };
}
