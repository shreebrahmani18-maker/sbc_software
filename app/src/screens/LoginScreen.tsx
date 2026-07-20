import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Circle } from "react-native-svg";
import { api, ApiError } from "../api/client";
import { useSession } from "../state/session";
import { useLanguage } from "../i18n/LanguageContext";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { Logo } from "../components/Logo";
import { colors, radius, spacing, typography } from "../theme/theme";

type YearRow = { YearID: number; FromDate: string; ToDate: string; YearGroup: string };

const HERO_BREAKPOINT = 860;

const FEATURES: { icon: keyof typeof Ionicons.glyphMap; text: string }[] = [
  { icon: "cube-outline", text: "Track every plate, rented or returned" },
  { icon: "people-outline", text: "Manage parties, deposits & ledgers" },
  { icon: "document-text-outline", text: "Print or export reports as PDF" },
];

// Decorative, abstract -- not a literal illustration, just layered brand-color circles for depth.
function HeroDecoration() {
  return (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice">
      <Circle cx="360" cy="60" r="140" fill={colors.primary} opacity={0.12} />
      <Circle cx="40" cy="520" r="180" fill={colors.primary} opacity={0.08} />
      <Circle cx="330" cy="480" r="60" fill={colors.onSecondary} opacity={0.06} />
      <Circle cx="60" cy="120" r="30" fill={colors.onSecondary} opacity={0.1} />
    </Svg>
  );
}

// Mirrors Login.cs: no username field — just a password + a selected financial year (dgvYear).
export function LoginScreen() {
  const { login } = useSession();
  const { t, lang, toggleLang } = useLanguage();
  const { width } = useWindowDimensions();
  const showHero = width >= HERO_BREAKPOINT;

  const [years, setYears] = useState<YearRow[]>([]);
  const [selectedYearId, setSelectedYearId] = useState<number | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .get<YearRow[]>("/api/auth/years")
      .then(setYears)
      .catch((err) => setError((err as Error).message));
  }, []);

  const handleLogin = async () => {
    // Matches Login.cs's txtPassword_KeyDown: empty password check first.
    if (!password) {
      setError("Enter Password");
      return;
    }
    if (!selectedYearId) {
      setError("Select a financial year");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await api.post<{
        success: boolean;
        silent?: boolean;
        token?: string;
        session?: any;
        company?: any;
      }>("/api/auth/login", { password, yearId: selectedYearId });

      if (result.silent) {
        // Matches the desktop app's latent bug: user-level success but no company row -> nothing happens.
        return;
      }
      if (result.success && result.token && result.session && result.company) {
        await login(result.token, result.session, result.company);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        // Matches Login.cs: "Enter Valid Password" MessageBox.
        setError(err.message);
        setPassword("");
      } else {
        setError((err as Error).message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {showHero ? (
        <View style={styles.hero}>
          <HeroDecoration />
          <View style={styles.heroContent}>
            <Logo height={26} maxWidth={220} />
            <Text style={styles.heroHeading}>Run your rental business, simplified.</Text>
            <View style={styles.featureList}>
              {FEATURES.map((f) => (
                <View key={f.text} style={styles.featureRow}>
                  <View style={styles.featureIcon}>
                    <Ionicons name={f.icon} size={16} color={colors.primary} />
                  </View>
                  <Text style={styles.featureText}>{f.text}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      ) : null}

      <View style={styles.formPanel}>
        <Pressable style={styles.langToggle} onPress={toggleLang}>
          <Text style={styles.langToggleText}>{lang === "en" ? "ગુજરાતી" : "English"}</Text>
        </Pressable>

        <View style={styles.centerArea}>
          {!showHero ? (
            <View style={styles.logoBadge}>
              <Logo height={36} />
            </View>
          ) : null}

          <Card style={styles.card}>
            <Text style={styles.title}>{t("loginTitle")}</Text>

            <Text style={styles.fieldLabel}>{t("password")}</Text>
            <TextInput
              style={styles.input}
              placeholder={t("password")}
              placeholderTextColor={colors.textMuted}
              secureTextEntry
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setError(null);
              }}
              onSubmitEditing={handleLogin}
            />

            <Text style={[styles.fieldLabel, { marginTop: spacing.lg }]}>{t("selectFinancialYear")}</Text>
            <ScrollView style={styles.yearList} contentContainerStyle={styles.yearListContent}>
              {years.map((item) => {
                const isSelected = selectedYearId === item.YearID;
                return (
                  <Pressable
                    key={item.YearID}
                    style={[styles.yearRow, isSelected && styles.yearRowSelected]}
                    onPress={() => setSelectedYearId(item.YearID)}
                  >
                    <View style={[styles.yearDot, isSelected && styles.yearDotSelected]} />
                    <Text style={[styles.yearText, isSelected && styles.yearTextSelected]}>{item.YearGroup}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Button label={t("loginButton")} onPress={handleLogin} loading={loading} style={styles.loginButton} />
          </Card>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, flexDirection: "row", backgroundColor: colors.background },
  hero: {
    flex: 1,
    maxWidth: 480,
    backgroundColor: colors.secondary,
    overflow: "hidden",
    justifyContent: "center",
    padding: spacing.xxxl,
  },
  heroContent: { gap: spacing.xl },
  heroHeading: { fontSize: 26, fontWeight: "700", color: colors.onSecondary, lineHeight: 34, maxWidth: 320 },
  featureList: { gap: spacing.md },
  featureRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  featureIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    backgroundColor: "rgba(252, 180, 84, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: { fontSize: 14, color: colors.onSecondaryMuted, flex: 1 },
  formPanel: { flex: 1 },
  langToggle: {
    position: "absolute",
    top: spacing.xl,
    right: spacing.xl,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    zIndex: 1,
  },
  langToggleText: { fontSize: 12, fontWeight: "600", color: colors.primary },
  centerArea: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl },
  logoBadge: {
    backgroundColor: colors.secondary,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.xl,
  },
  card: { width: 380, maxWidth: "100%" },
  title: { ...typography.h3, marginBottom: spacing.lg },
  fieldLabel: { ...typography.label, marginBottom: spacing.xs },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.textPrimary,
    backgroundColor: colors.background,
  },
  yearList: { maxHeight: 170, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md },
  yearListContent: { padding: spacing.xs },
  yearRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
  },
  yearRowSelected: { backgroundColor: colors.primarySurface },
  yearDot: { width: 8, height: 8, borderRadius: radius.full, backgroundColor: colors.borderStrong },
  yearDotSelected: { backgroundColor: colors.primary },
  yearText: { fontSize: 14, color: colors.textPrimary },
  yearTextSelected: { color: colors.primary, fontWeight: "700" },
  errorBox: {
    backgroundColor: colors.dangerSurface,
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginTop: spacing.md,
  },
  errorText: { color: colors.danger, fontSize: 13, textAlign: "center" },
  loginButton: { marginTop: spacing.lg },
});
