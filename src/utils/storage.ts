import { createMMKV } from "react-native-mmkv";

// W v4 zamiast 'new MMKV()' wywołujemy 'createMMKV()'
export const storage = createMMKV();
