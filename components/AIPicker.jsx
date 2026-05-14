import * as SecureStore from "expo-secure-store";
import { Check, ChevronDown, Search, X } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

const INITIAL_PROVIDERS = [
  {
    id: "openrouter",
    name: "OpenRouter",
    placeholder: "sk-or-...",
    models: [],
  },
  // {
  //   id: "openai",
  //   name: "OpenAI",
  //   placeholder: "sk-...",
  //   models: ["gpt-4o", "gpt-4o-mini", "o3", "o4-mini"],
  // },
  // {
  //   id: "anthropic",
  //   name: "Anthropic",
  //   placeholder: "sk-ant-...",
  //   models: ["claude-opus-4", "claude-sonnet-4", "claude-haiku-3.5"],
  // },
  // {
  //   id: "google",
  //   name: "Google",
  //   placeholder: "AIza...",
  //   models: ["gemini-2.5-pro", "gemini-2.5-flash", "gemini-2.0-flash"],
  // },
  // {
  //   id: "mistral",
  //   name: "Mistral",
  //   placeholder: "Enter API key...",
  //   models: ["mistral-large-2", "mistral-small-3", "codestral"],
  // },
  // {
  //   id: "groq",
  //   name: "Groq",
  //   placeholder: "gsk_...",
  //   models: ["llama-3.3-70b", "llama-3.1-8b", "gemma2-9b"],
  // },
];

function fetchModelsForProvider() {
  fetch("https://openrouter.ai/api/v1/models")
    .then((r) => r.json())
    .then((data) => {
      const visionModels = data.data
        .filter(
          (m) =>
            Array.isArray(m.architecture?.input_modalities) &&
            m.architecture.input_modalities.includes("image"),
        )
        .map((m) => m.id) // ← samo id, tak jak w pozostałych providerach
        .sort();

      setProviders((prev) =>
        prev.map((p) =>
          p.id === "openrouter"
            ? { ...p, models: visionModels, loadingModels: false }
            : p,
        ),
      );
    })
    .catch(() => {
      setProviders((prev) =>
        prev.map((p) =>
          p.id === "openrouter" ? { ...p, loadingModels: false } : p,
        ),
      );
    });
}

// ── Reusable Picker ────────────────────────────────────────────────────────────
function Picker({ label, value, options, onChange, loading }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { height } = useWindowDimensions();

  const filtered = options.filter((opt) =>
    opt.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <Text className="text-neutral-500 text-xs font-medium uppercase tracking-widest mb-1">
        {label}
      </Text>

      <TouchableOpacity
        onPress={() => !loading && setOpen(true)}
        className="w-full flex-row items-center justify-between rounded-xl border border-neutral-700 bg-neutral-800/50 px-4 py-3 mb-4"
        activeOpacity={0.7}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#71717a" />
        ) : (
          <>
            <Text
              className="text-white text-sm font-medium flex-1 mr-2"
              numberOfLines={1}
            >
              {value ?? "Wybierz model..."}
            </Text>
            <ChevronDown size={16} color="#71717a" />
          </>
        )}
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable
          className="flex-1 bg-black/60 justify-end"
          onPress={() => {
            setOpen(false);
            setSearch("");
          }}
        >
          <Pressable onPress={() => {}}>
            <View
              className="bg-neutral-900 border border-neutral-800 rounded-t-2xl px-4 pt-4 pb-8"
              style={{ maxHeight: height * 0.66 }}
            >
              <View className="w-10 h-1 rounded-full bg-neutral-700 self-center mb-4" />

              <Text className="text-white font-semibold text-base mb-3">
                {label}
              </Text>

              <View className="flex-row items-center rounded-xl border border-neutral-700 bg-neutral-800/50 px-3 mb-3">
                <Search size={14} color="#71717a" />
                <TextInput
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Szukaj modelu..."
                  placeholderTextColor="#52525b"
                  autoCorrect={false}
                  autoCapitalize="none"
                  className="flex-1 py-2.5 px-2 text-white text-sm"
                />
                {search.length > 0 && (
                  <TouchableOpacity onPress={() => setSearch("")}>
                    <X size={14} color="#71717a" />
                  </TouchableOpacity>
                )}
              </View>

              <Text className="text-neutral-600 text-xs mb-2">
                {filtered.length} {filtered.length === 1 ? "model" : "modeli"}
              </Text>

              <ScrollView showsVerticalScrollIndicator={false}>
                {filtered.length === 0 ? (
                  <Text className="text-neutral-600 text-sm text-center py-6">
                    Brak wyników dla „{search}"
                  </Text>
                ) : (
                  filtered.map((opt) => {
                    const active = opt === value;
                    const isFree = opt.includes(":free");

                    return (
                      <TouchableOpacity
                        key={opt}
                        onPress={() => {
                          onChange(opt);
                          setOpen(false);
                          setSearch("");
                        }}
                        className={`flex-row items-center justify-between px-4 py-3 rounded-xl mb-1 ${
                          active ? "bg-primary/15" : "bg-neutral-800/60"
                        }`}
                        activeOpacity={0.7}
                      >
                        <View className="flex-1 mr-2">
                          <Text
                            className={`text-sm font-medium ${active ? "text-primary" : "text-neutral-300"}`}
                            numberOfLines={1}
                          >
                            {opt}
                          </Text>
                        </View>

                        <View className="flex-row items-center gap-2">
                          {/* ✅ badge free */}
                          {isFree && (
                            <View className="bg-emerald-500/15 px-2 py-0.5 rounded-full">
                              <Text className="text-emerald-400 text-xs font-medium">
                                free
                              </Text>
                            </View>
                          )}
                          {active && <Check size={15} color="#7c3aed" />}
                        </View>
                      </TouchableOpacity>
                    );
                  })
                )}
              </ScrollView>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

// ── Main Card ──────────────────────────────────────────────────────────────────
export function AISettingsCard() {
  // ✅ useState wewnątrz komponentu
  const [providers, setProviders] = useState(INITIAL_PROVIDERS);
  const [provider, setProvider] = useState(INITIAL_PROVIDERS[0]);
  const [model, setModel] = useState(null);
  const [apiKey, setApiKey] = useState("");
  const [savedModelLoaded, setSavedModelLoaded] = useState(false);

  useEffect(() => {
    SecureStore.getItemAsync("api_key").then((saved) => {
      if (saved) setApiKey(saved);
    });
  }, []);

  useEffect(() => {
    const loadSaved = async () => {
      const [savedKey, savedModel, savedProvider] = await Promise.all([
        SecureStore.getItemAsync("api_key"),
        SecureStore.getItemAsync("ai_model"),
        SecureStore.getItemAsync("ai_provider"),
      ]);

      if (savedKey) setApiKey(savedKey);
      if (savedModel) {
        setModel(savedModel);
        setSavedModelLoaded(true);
      }
      if (savedProvider) {
        const p = providers.find((x) => x.id === savedProvider);
        if (p) setProvider(p);
      }
    };

    loadSaved();
  }, []);

  const handleSave = async () => {
    await SecureStore.setItemAsync("api_key", apiKey);
    await SecureStore.setItemAsync("ai_model", model);
    await SecureStore.setItemAsync("ai_provider", provider.id);
  };

  useEffect(() => {
    fetch("https://openrouter.ai/api/v1/models")
      .then((r) => r.json())
      .then((data) => {
        const visionModels = data.data
          .filter(
            (m) =>
              Array.isArray(m.architecture?.input_modalities) &&
              m.architecture.input_modalities.includes("image"),
          )
          .map((m) => m.id)
          .sort();

        setProviders((prev) =>
          prev.map((p) =>
            p.id === "openrouter"
              ? { ...p, models: visionModels, loadingModels: false }
              : p,
          ),
        );

        setSavedModelLoaded((loaded) => {
          if (!loaded) setModel(visionModels[0] ?? null);
          return loaded;
        });
      })
      .catch(() => {
        setProviders((prev) =>
          prev.map((p) =>
            p.id === "openrouter" ? { ...p, loadingModels: false } : p,
          ),
        );
      });
  }, []);

  // zsynchronizuj provider z providers gdy się zaktualizują
  useEffect(() => {
    const updated = providers.find((p) => p.id === provider.id);
    if (updated) setProvider(updated);
  }, [providers]);

  const handleProviderChange = (name) => {
    const p = providers.find((x) => x.name === name);
    setProvider(p);
    setModel(p.models[0] ?? null);
  };

  return (
    <View className="w-full bg-neutral-900">
      <Text className="text-xl font-bold text-white mb-1">AI Settings</Text>
      <Text className="text-neutral-500 text-sm mb-6 leading-relaxed">
        Here you can set up your API key for AI integration
      </Text>

      {/* Provider picker */}
      <Picker
        label="Provider"
        value={provider.name}
        options={providers.map((p) => p.name)}
        onChange={handleProviderChange}
      />

      {/* Model picker */}
      <Picker
        label="Model"
        value={model}
        options={provider.models}
        onChange={setModel}
        loading={provider.loadingModels}
      />

      {/* API Key */}
      <Text className="text-neutral-500 text-xs font-medium uppercase tracking-widest mb-1.5">
        API Key
      </Text>
      <TextInput
        value={apiKey}
        onChangeText={setApiKey}
        placeholder={provider.placeholder}
        placeholderTextColor="#52525b"
        secureTextEntry
        autoCorrect={false}
        autoCapitalize="none"
        className="w-full rounded-xl border border-neutral-700 bg-neutral-800/50 px-4 py-3 text-white mb-5"
      />

      {/* Save */}
      <TouchableOpacity
        onPress={handleSave}
        disabled={!apiKey || !model}
        className={`w-full rounded-xl py-3 items-center ${
          apiKey && model ? "bg-primary" : "bg-neutral-800"
        }`}
        activeOpacity={0.85}
      >
        <Text
          className={`font-semibold text-sm ${
            apiKey && model ? "text-white" : "text-neutral-600"
          }`}
        >
          Save
        </Text>
      </TouchableOpacity>
    </View>
  );
}
