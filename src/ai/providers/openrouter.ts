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
  // 1. Spróbuj wprost
  try {
    return JSON.parse(raw);
  } catch {}

  // 2. Strip markdown code block
  const mdMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (mdMatch) {
    try {
      return JSON.parse(mdMatch[1].trim());
    } catch {}
  }

  // 3. Wytnij pierwszy obiekt JSON z tekstu
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {}
  }

  throw new Error(`Cannot extract JSON from: ${raw}`);
};

export const verifyWithOpenRouter = async (
  base64Image: string,
  userPrompt: string,
  systemPrompt: string,
  referenceImageBase64?: string | null,
): Promise<AIVerificationResult> => {
  const key = await SecureStore.getItemAsync("api_key");
  const model = await SecureStore.getItemAsync("ai_model");

  const OPENROUTER_API_KEY = key || "";
  const OPENROUTER_MODEL = model || "google/gemma-4-31b-it:free";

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

  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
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
    throw new Error(`OpenRouter error ${response.status}: ${err}`);
  }

  const data = await response.json();
  const raw = data.choices?.[0]?.message?.content;

  const parsed = extractJSON(raw);
  return VerificationSchema.parse(parsed);
};
