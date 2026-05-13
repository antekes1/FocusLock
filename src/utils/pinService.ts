// src/services/pinService.ts
import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";

const PIN_KEY = "focuslock_strict_pin";
const TOKEN_KEY = "focuslock_token";

async function hashPin(pin: string): Promise<string> {
  return await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    pin + "focuslock_salt",
  );
}

export async function savePin(pin: string): Promise<void> {
  const hashed = await hashPin(pin);
  await SecureStore.setItemAsync(PIN_KEY, hashed);
}

export async function verifyPin(pin: string): Promise<boolean> {
  const hashed = await hashPin(pin);
  const stored = await SecureStore.getItemAsync(PIN_KEY);
  return stored === hashed;
}

export async function hasPin(): Promise<boolean> {
  const stored = await SecureStore.getItemAsync(PIN_KEY);
  return stored !== null;
}

export async function clearPin(): Promise<void> {
  await SecureStore.deleteItemAsync(PIN_KEY);
}

export async function saveToken(token: string): Promise<void> {
  await SecureStore.setItemAsync("api_key", token);
}

export async function getToken(): Promise<string | null> {
  const key = await SecureStore.getItemAsync("api_key");
  return key;
}

export async function clearToken(): Promise<void> {
  await SecureStore.deleteItemAsync("api_key");
}
