import * as SecureStore from "expo-secure-store";
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompts";
import { AIVerificationResult } from "./providers/openrouter";

export const verifyTaskWithAI = async (
  base64Image: string,
  aiPrompt: string,
  referenceImageUri?: string | null,
): Promise<AIVerificationResult> => {
  // Załaduj obraz referencyjny jeśli istnieje (lokalny URI → base64)
  let refBase64: string | null = null;
  if (referenceImageUri) {
    const { manipulateAsync, SaveFormat } =
      await import("expo-image-manipulator");
    const result = await manipulateAsync(referenceImageUri, [], {
      base64: true,
      format: SaveFormat.JPEG,
    });
    refBase64 = result.base64 ?? null;
  }

  const userPrompt = buildUserPrompt(aiPrompt);

  const provider = await SecureStore.getItemAsync("ai_provider");
  switch (provider) {
    case "openrouter":
    default: {
      const { verifyWithOpenRouter } = await import("./providers/openrouter");
      return verifyWithOpenRouter(
        base64Image,
        userPrompt,
        SYSTEM_PROMPT,
        refBase64,
      );
    }
  }
};
