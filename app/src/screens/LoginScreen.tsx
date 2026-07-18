import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from "react-native";
import { api, ApiError } from "../api/client";
import { useSession } from "../state/session";
import { useLanguage } from "../i18n/LanguageContext";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { colors, radius, spacing, typography, shadow } from "../theme/theme";

type YearRow = { YearID: number; FromDate: string; ToDate: string; YearGroup: string };

// Mirrors Login.cs: no username field — just a password + a selected financial year (dgvYear).
export function LoginScreen() {
  const { login } = useSession();
  const { t, lang, toggleLang } = useLanguage();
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
      <Pressable style={styles.langToggle} onPress={toggleLang}>
        <Text style={styles.langToggleText}>{lang === "en" ? "ગુજરાતી" : "English"}</Text>
      </Pressable>

      <View style={styles.centerArea}>
        <View style={styles.brandMark}>
          <Text style={styles.brandMarkText}>BC</Text>
        </View>
        <Text style={styles.appName}>BrahmaniCentring</Text>
        <Text style={styles.appTagline}>Centring plate rental & billing</Text>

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
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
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
  },
  langToggleText: { fontSize: 12, fontWeight: "600", color: colors.primary },
  centerArea: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl },
  brandMark: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
    ...shadow.raised,
  },
  brandMarkText: { color: colors.white, fontSize: 20, fontWeight: "700" },
  appName: { ...typography.h2, marginBottom: 2 },
  appTagline: { ...typography.small, marginBottom: spacing.xl },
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
