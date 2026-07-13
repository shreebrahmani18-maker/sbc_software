import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { api, ApiError } from "../api/client";
import { useSession } from "../state/session";
import { useLanguage } from "../i18n/LanguageContext";

type YearRow = { YearID: number; FromDate: string; ToDate: string; YearGroup: string };

const NAVY = "#1B3A76";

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
      <View style={styles.card}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{t("loginTitle")}</Text>
          <Pressable onPress={toggleLang}>
            <Text style={styles.langToggle}>{lang === "en" ? "ગુજરાતી" : "English"}</Text>
          </Pressable>
        </View>

        <TextInput
          style={styles.input}
          placeholder={t("password")}
          secureTextEntry
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            setError(null);
          }}
          onSubmitEditing={handleLogin}
        />

        <Text style={styles.label}>{t("selectFinancialYear")}</Text>
        <FlatList
          data={years}
          keyExtractor={(item) => String(item.YearID)}
          style={styles.yearList}
          renderItem={({ item }) => (
            <Pressable
              style={[
                styles.yearRow,
                selectedYearId === item.YearID && styles.yearRowSelected,
              ]}
              onPress={() => setSelectedYearId(item.YearID)}
            >
              <Text
                style={[
                  styles.yearText,
                  selectedYearId === item.YearID && styles.yearTextSelected,
                ]}
              >
                {item.YearGroup}
              </Text>
            </Pressable>
          )}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={styles.button} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>{t("loginButton")}</Text>}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#e6e6e6" },
  card: {
    width: 340,
    backgroundColor: "white",
    borderRadius: 8,
    padding: 24,
    borderWidth: 1,
    borderColor: NAVY,
  },
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  title: { fontSize: 20, fontWeight: "700", color: NAVY },
  langToggle: { fontSize: 12, color: NAVY, textDecorationLine: "underline" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
    fontSize: 15,
  },
  label: { fontSize: 13, color: "#555", marginBottom: 6 },
  yearList: { maxHeight: 160, borderWidth: 1, borderColor: "#ccc", borderRadius: 4, marginBottom: 16 },
  yearRow: { paddingVertical: 10, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: "#eee" },
  yearRowSelected: { backgroundColor: NAVY },
  yearText: { fontSize: 14, color: "#222" },
  yearTextSelected: { color: "white", fontWeight: "600" },
  error: { color: "#c0392b", marginBottom: 12, fontSize: 13, textAlign: "center" },
  button: { backgroundColor: NAVY, paddingVertical: 12, borderRadius: 4, alignItems: "center" },
  buttonText: { color: "white", fontWeight: "700", fontSize: 15 },
});
