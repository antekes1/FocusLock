import { Feather } from "@expo/vector-icons";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Linking,
  Modal,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
// ✅ FIX 1: SafeAreaView z właściwej paczki
import { SafeAreaView } from "react-native-safe-area-context";

// ─── Android: lazy import ─────────────────────────────────────────────────────
let InstalledApps = null;
if (Platform.OS === "android") {
  try {
    InstalledApps = require("react-native-launcher-kit").InstalledApps;
  } catch {
    console.warn("[AppBlockerPicker] react-native-launcher-kit not linked");
  }
}

const IOS_APPS = [
  {
    id: "instagram",
    label: "Instagram",
    scheme: "instagram://",
    color: "#E1306C",
  },
  { id: "tiktok", label: "TikTok", scheme: "tiktok://", color: "#010101" },
  { id: "youtube", label: "YouTube", scheme: "youtube://", color: "#FF0000" },
  {
    id: "twitter",
    label: "X (Twitter)",
    scheme: "twitter://",
    color: "#000000",
  },
  { id: "facebook", label: "Facebook", scheme: "fb://", color: "#1877F2" },
  {
    id: "messenger",
    label: "Messenger",
    scheme: "fb-messenger://",
    color: "#0099FF",
  },
  {
    id: "snapchat",
    label: "Snapchat",
    scheme: "snapchat://",
    color: "#FFFC00",
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    scheme: "whatsapp://",
    color: "#25D366",
  },
  { id: "telegram", label: "Telegram", scheme: "tg://", color: "#26A5E4" },
  { id: "reddit", label: "Reddit", scheme: "reddit://", color: "#FF4500" },
  { id: "discord", label: "Discord", scheme: "discord://", color: "#5865F2" },
  { id: "netflix", label: "Netflix", scheme: "nflx://", color: "#E50914" },
  { id: "spotify", label: "Spotify", scheme: "spotify://", color: "#1DB954" },
  { id: "twitch", label: "Twitch", scheme: "twitch://", color: "#9146FF" },
  {
    id: "pinterest",
    label: "Pinterest",
    scheme: "pinterest://",
    color: "#E60023",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    scheme: "linkedin://",
    color: "#0A66C2",
  },
  { id: "gmail", label: "Gmail", scheme: "googlegmail://", color: "#EA4335" },
  {
    id: "chrome",
    label: "Chrome",
    scheme: "googlechrome://",
    color: "#4285F4",
  },
  {
    id: "gmaps",
    label: "Google Maps",
    scheme: "comgooglemaps://",
    color: "#34A853",
  },
  {
    id: "amazon",
    label: "Amazon",
    scheme: "com.amazon.mobile.shopping://",
    color: "#FF9900",
  },
  { id: "uber", label: "Uber", scheme: "uber://", color: "#000000" },
  { id: "bolt", label: "Bolt", scheme: "taxify://", color: "#34D186" },
  {
    id: "duolingo",
    label: "Duolingo",
    scheme: "duolingo://",
    color: "#58CC02",
  },
  { id: "bereal", label: "BeReal", scheme: "bereal://", color: "#000000" },
  { id: "threads", label: "Threads", scheme: "barcelona://", color: "#000000" },
];

// ─── Komponent ikony ──────────────────────────────────────────────────────────
function AppIcon({ label, iconUri, color, size = 44 }) {
  const initials = (label ?? "??").slice(0, 2).toUpperCase();
  const radius = size * 0.22;

  if (iconUri) {
    return (
      <Image
        source={{ uri: iconUri }}
        style={{ width: size, height: size, borderRadius: radius }}
        resizeMode="cover"
      />
    );
  }

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        backgroundColor: color ?? "#374151",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ color: "#fff", fontWeight: "700", fontSize: size * 0.34 }}>
        {initials}
      </Text>
    </View>
  );
}

// ─── Wiersz pojedynczej aplikacji ─────────────────────────────────────────────
const AppItem = React.memo(({ app, selected, onToggle }) => (
  <TouchableOpacity
    onPress={() => onToggle(app)}
    activeOpacity={0.7}
    style={{
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginHorizontal: 8,
      marginBottom: 4,
      borderRadius: 16,
      // ✅ FIX 2: style zamiast className dla warunkowego tła
      backgroundColor: selected ? "#262626" : "transparent",
    }}
  >
    <AppIcon
      label={app.label}
      iconUri={app.iconUri}
      color={app.color}
      size={46}
    />

    <View style={{ flex: 1, marginLeft: 12 }}>
      <Text
        style={{ color: "#fff", fontWeight: "500", fontSize: 16 }}
        numberOfLines={1}
      >
        {app.label}
      </Text>
      {app.packageName ? (
        <Text
          style={{ color: "#6b7280", fontSize: 12, marginTop: 2 }}
          numberOfLines={1}
        >
          {app.packageName}
        </Text>
      ) : app.scheme ? (
        <Text
          style={{ color: "#4b5563", fontSize: 12, marginTop: 2 }}
          numberOfLines={1}
        >
          {app.scheme}
        </Text>
      ) : null}
    </View>

    <View
      style={{
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: selected ? "#3b82f6" : "transparent",
        borderColor: selected ? "#3b82f6" : "#525252",
      }}
    >
      {selected && <Feather name="check" size={11} color="#fff" />}
    </View>
  </TouchableOpacity>
));

// ─── Główny komponent ─────────────────────────────────────────────────────────
export default function AppBlockerPicker({
  blockedApps = [],
  onAddApp,
  onRemoveApp,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [allApps, setAllApps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        let result = [];

        if (Platform.OS === "android" && InstalledApps) {
          const raw = await InstalledApps.getSortedApps({
            includeVersion: false,
            includeAccentColor: true,
          });
          result = raw.map((a) => ({
            id: a.packageName,
            label: a.label,
            packageName: a.packageName,
            iconUri: a.icon
              ? a.icon.startsWith("/")
                ? `file://${a.icon}`
                : `data:image/png;base64,${a.icon}`
              : null,
            color: a.accentColor ?? "#374151",
          }));
        } else if (Platform.OS === "android" && !InstalledApps) {
          throw new Error(
            "react-native-launcher-kit nie jest zlinkowany.\nUruchom: npx expo run:android",
          );
        } else {
          const checked = await Promise.all(
            IOS_APPS.map(async (app) => {
              let installed = false;
              try {
                installed = await Linking.canOpenURL(app.scheme);
              } catch {}
              return { ...app, installed };
            }),
          );
          result = checked.filter((a) => a.installed);
          if (result.length === 0) result = IOS_APPS;
        }

        if (!cancelled) setAllApps(result);
      } catch (err) {
        if (!cancelled)
          setError(err.message ?? "Nie można załadować aplikacji");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return allApps;
    return allApps.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        (a.packageName && a.packageName.toLowerCase().includes(q)),
    );
  }, [allApps, query]);

  const isBlocked = useCallback(
    (app) => blockedApps.some((b) => b.id === app.id),
    [blockedApps],
  );
  const handleToggle = useCallback(
    (app) => (isBlocked(app) ? onRemoveApp(app) : onAddApp(app)),
    [isBlocked, onAddApp, onRemoveApp],
  );

  return (
    <>
      {/* TRIGGER + CHIPSY */}
      <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
        {blockedApps.length > 0 && (
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 8,
              marginBottom: 12,
            }}
          >
            {blockedApps.map((app) => (
              <View
                key={app.id}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#262626",
                  borderWidth: 1,
                  borderColor: "#404040",
                  borderRadius: 999,
                  paddingLeft: 4,
                  paddingRight: 8,
                  paddingVertical: 4,
                  gap: 6,
                }}
              >
                <AppIcon
                  label={app.label}
                  iconUri={app.iconUri}
                  color={app.color}
                  size={22}
                />
                <Text
                  style={{ color: "#fff", fontSize: 14, fontWeight: "500" }}
                >
                  {app.label}
                </Text>
                <TouchableOpacity
                  onPress={() => onRemoveApp(app)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Feather name="x" size={13} color="#9ca3af" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* ✅ FIX 3: style zamiast className — gwarantowany kolor tekstu */}
        <TouchableOpacity
          onPress={() => setOpen(true)}
          activeOpacity={0.7}
          style={{
            backgroundColor: "#171717",
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderWidth: 1,
            borderColor: "#262626",
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
          }}
        >
          <Feather name="plus-circle" size={18} color="#6b7280" />
          <Text style={{ flex: 1, color: "#6b7280", fontSize: 16 }}>
            {blockedApps.length === 0
              ? "Dodaj aplikację do blokady…"
              : "Dodaj więcej…"}
          </Text>
          <Feather name="chevron-right" size={16} color="#4b5563" />
        </TouchableOpacity>
      </View>

      {/* MODAL */}
      <Modal
        visible={open}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setOpen(false)}
      >
        {/* ✅ FIX 1: SafeAreaView z react-native-safe-area-context */}
        <SafeAreaView style={{ flex: 1, backgroundColor: "#030712" }}>
          {/* Nagłówek */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 16,
              paddingTop: 12,
              paddingBottom: 16,
              borderBottomWidth: 1,
              borderBottomColor: "#262626",
            }}
          >
            <View>
              <Text style={{ color: "#fff", fontSize: 18, fontWeight: "600" }}>
                Wybierz aplikacje
              </Text>
              <Text style={{ color: "#6b7280", fontSize: 12, marginTop: 2 }}>
                {Platform.OS === "android"
                  ? "Wszystkie zainstalowane aplikacje"
                  : "Popularne aplikacje wykryte na urządzeniu"}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setOpen(false)}
              style={{
                backgroundColor: "#262626",
                borderRadius: 999,
                padding: 8,
              }}
            >
              <Feather name="x" size={18} color="#9ca3af" />
            </TouchableOpacity>
          </View>

          {/* Info iOS */}
          {Platform.OS === "ios" && (
            <View
              style={{
                marginHorizontal: 16,
                marginTop: 12,
                backgroundColor: "rgba(59,130,246,0.1)",
                borderWidth: 1,
                borderColor: "rgba(59,130,246,0.2)",
                borderRadius: 12,
                padding: 10,
                flexDirection: "row",
                alignItems: "flex-start",
                gap: 8,
              }}
            >
              <Feather
                name="info"
                size={13}
                color="#3b82f6"
                style={{ marginTop: 1 }}
              />
              <Text
                style={{
                  color: "#60a5fa",
                  fontSize: 12,
                  flex: 1,
                  lineHeight: 20,
                }}
              >
                iOS nie pozwala na pobieranie pełnej listy zainstalowanych
                aplikacji. Widoczne są popularne aplikacje wykryte przez URL
                Schemes.
              </Text>
            </View>
          )}

          {/* Wyszukiwarka */}
          <View
            style={{
              marginHorizontal: 16,
              marginTop: 12,
              marginBottom: 8,
              backgroundColor: "#171717",
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 10,
              borderWidth: 1,
              borderColor: "#262626",
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
            }}
          >
            <Feather name="search" size={16} color="#6b7280" />
            <TextInput
              style={{ flex: 1, color: "#fff", fontSize: 16, marginLeft: 4 }}
              placeholder="Szukaj aplikacji…"
              placeholderTextColor="#6b7280"
              value={query}
              onChangeText={setQuery}
              autoFocus
              autoCorrect={false}
              clearButtonMode="while-editing"
            />
          </View>

          {blockedApps.length > 0 && (
            <Text
              style={{
                color: "#6b7280",
                fontSize: 12,
                paddingHorizontal: 24,
                marginBottom: 4,
              }}
            >
              Wybrano: {blockedApps.length} aplikacj
              {blockedApps.length === 1 ? "ę" : "e"}
            </Text>
          )}

          {/* Lista / Loader / Błąd */}
          {loading ? (
            <View
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
              }}
            >
              <ActivityIndicator color="#6b7280" size="large" />
              <Text style={{ color: "#6b7280", fontSize: 14 }}>
                Ładowanie aplikacji…
              </Text>
            </View>
          ) : error ? (
            <View
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                paddingHorizontal: 32,
              }}
            >
              <Feather name="alert-circle" size={32} color="#ef4444" />
              <Text
                style={{ color: "#f87171", fontSize: 14, textAlign: "center" }}
              >
                {error}
              </Text>
              <TouchableOpacity
                onPress={() => setOpen(false)}
                style={{
                  marginTop: 8,
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  backgroundColor: "#262626",
                  borderRadius: 12,
                }}
              >
                <Text style={{ color: "#fff", fontSize: 14 }}>Zamknij</Text>
              </TouchableOpacity>
            </View>
          ) : filtered.length === 0 ? (
            <View
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <Feather name="smartphone" size={32} color="#4b5563" />
              <Text style={{ color: "#6b7280", fontSize: 14 }}>
                Brak wyników dla „{query}"
              </Text>
            </View>
          ) : (
            <FlatList
              data={filtered}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <AppItem
                  app={item}
                  selected={isBlocked(item)}
                  onToggle={handleToggle}
                />
              )}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: 100, paddingTop: 4 }}
              showsVerticalScrollIndicator={false}
              initialNumToRender={20}
              maxToRenderPerBatch={20}
              windowSize={10}
              getItemLayout={(_, index) => ({
                length: 68,
                offset: 68 * index,
                index,
              })}
            />
          )}

          {/* Przycisk potwierdzenia */}
          {blockedApps.length > 0 && (
            <View
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                paddingHorizontal: 16,
                paddingBottom: 24,
                paddingTop: 12,
                backgroundColor: "#030712",
                borderTopWidth: 1,
                borderTopColor: "#262626",
              }}
            >
              <TouchableOpacity
                onPress={() => setOpen(false)}
                style={{
                  backgroundColor: "#2563eb",
                  borderRadius: 16,
                  paddingVertical: 14,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{ color: "#fff", fontWeight: "600", fontSize: 16 }}
                >
                  Potwierdź ({blockedApps.length} apk
                  {blockedApps.length === 1 ? "ę" : "i"})
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </SafeAreaView>
      </Modal>
    </>
  );
}
