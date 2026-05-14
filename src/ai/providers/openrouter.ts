import * as SecureStore from "expo-secure-store";
import { z } from "zod";

const VerificationSchema = z.object({
  verified: z.boolean(),
  reason: z.string(),
});

export type AIVerificationResult = z.infer<typeof VerificationSchema>;

const VERIFICATION_JSON_SCHEMA = {
  type: "json_schema",
  json_schema: {
    name: "VerificationResult",
    schema: {
      type: "object",
      properties: {
        verified: { type: "boolean" },
        reason: { type: "string" },
      },
      required: ["verified", "reason"],
      additionalProperties: false,
    },
  },
};

const extractJSON = (raw: string): unknown => {
  try {
    return JSON.parse(raw);
  } catch {}

  const mdMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (mdMatch) {
    try {
      return JSON.parse(mdMatch[1].trim());
    } catch {}
  }

  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {}
  }

  throw new Error(`Cannot extract JSON from: ${raw}`);
};

const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

export const verifyWithOpenRouter = async (
  base64Image: string,
  userPrompt: string,
  systemPrompt: string,
  referenceImageBase64?: string | null,
  retries = 3,
): Promise<AIVerificationResult> => {
  const key = await SecureStore.getItemAsync("api_key");
  const model = await SecureStore.getItemAsync("ai_model");

  const apiKey = key || "";
  const aiModel = model || "google/gemma-4-31b-it:free";

  const imageContent: object[] = [
    { type: "text", text: userPrompt },
    {
      type: "image_url",
      image_url: { url: `data:image/jpeg;base64,${base64Image}` },
    },
  ];

  if (referenceImageBase64) {
    imageContent.push({
      type: "text",
      text: "Reference image of the completed task:",
    });
    imageContent.push({
      type: "image_url",
      image_url: { url: `data:image/jpeg;base64,${referenceImageBase64}` },
    });
  }

  for (let attempt = 1; attempt <= retries; attempt++) {
    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: aiModel,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: imageContent },
          ],
          response_format: VERIFICATION_JSON_SCHEMA,
        }),
      },
    );

    if (!response.ok) {
      const err = await response.text();
      const isRetryable = response.status === 502 || response.status === 503;

      // ✅ Błędy których nie ma sensu retry'ować
      if (response.status === 401) {
        throw new Error("Nieprawidłowy klucz API. Sprawdź ustawienia.");
      }

      if (response.status === 403) {
        throw new Error(
          "Brak dostępu. Klucz API nie ma uprawnień do tego modelu.",
        );
      }

      if (response.status === 429) {
        throw new Error("Przekroczono limit requestów. Spróbuj za chwilę.");
      }

      if (response.status === 400) {
        throw new Error("Nieprawidłowy request. Sprawdź wybrany model.");
      }

      if (isRetryable && attempt < retries) {
        console.warn(
          `⚠️ Attempt ${attempt} failed (${response.status}), retrying in ${attempt * 1500}ms...`,
        );
        await sleep(attempt * 1500);
        continue;
      }

      throw new Error(`OpenRouter error ${response.status}: ${err}`);
    }

    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content;
    const parsed = extractJSON(raw);
    return VerificationSchema.parse(parsed);
  }

  throw new Error("Max retries exceeded");
};
