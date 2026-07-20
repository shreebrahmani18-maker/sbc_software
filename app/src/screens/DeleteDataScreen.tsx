import React, { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { deleteDataApi } from "../api/deleteData";
import { partyApi, Party } from "../api/party";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { SearchableAutocomplete } from "../components/SearchableAutocomplete";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { useLanguage } from "../i18n/LanguageContext";
import { colors, radius, spacing, typography } from "../theme/theme";

// Mirrors DeleteData.cs: wipes ALL of a party's transaction history (deposits, ledger notes, etc.)
// across every financial year — the original passes only @PartyID with no year/company scoping.
// This is the single most dangerous action in the app, so it keeps the original's double confirmation.
export function DeleteDataScreen({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const [allParties, setAllParties] = useState<Party[]>([]);
  const [partyText, setPartyText] = useState("");
  const [selectedParty, setSelectedParty] = useState<Party | null>(null);
  const [confirmStep, setConfirmStep] = useState<0 | 1 | 2>(0);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    partyApi.list("").then(setAllParties);
  }, []);

  const partySuggestions = allParties.filter((p) => p.PartyName.toLowerCase().includes(partyText.toLowerCase()));

  const handleDeleteClick = () => {
    if (!selectedParty) {
      setMessage({ text: "Select a party first", isError: true });
      return;
    }
    setConfirmStep(1);
  };

  const handleFirstConfirm = () => setConfirmStep(2);

  const handleFinalConfirm = async () => {
    setConfirmStep(0);
    if (!selectedParty) return;
    const result = await deleteDataApi.deleteParty(selectedParty.PartyID);
    setMessage({
      text: result.message || "Nothing was deleted (no data found for this party).",
      isError: !result.message,
    });
    setPartyText("");
    setSelectedParty(null);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t("deleteDataTitle")}</Text>
        <Pressable onPress={onClose}>
          <Text style={styles.close}>{t("close")}</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card>
          <View style={styles.warningBanner}>
            <Ionicons name="warning-outline" size={18} color={colors.danger} />
            <Text style={styles.warning}>{t("deleteWarning")}</Text>
          </View>

          <Text style={styles.fieldLabel}>{t("partyName")}</Text>
          <SearchableAutocomplete
            value={partyText}
            isSelected={!!selectedParty}
            onChangeText={(txt) => {
              setPartyText(txt.toUpperCase());
              setSelectedParty(null);
              setMessage(null);
            }}
            suggestions={partySuggestions}
            getLabel={(p) => `${p.PartyName} (${p.MobileNo1})`}
            onSelect={(p) => {
              setPartyText(p.PartyName);
              setSelectedParty(p);
            }}
            placeholder="Search party"
          />
          {selectedParty ? <Text style={styles.mobileHint}>Mobile: {selectedParty.MobileNo1}</Text> : null}

          {message ? (
            <View style={[styles.messageBox, message.isError ? styles.errorBox : styles.successBox]}>
              <Text style={[styles.messageText, { color: message.isError ? colors.danger : colors.success }]}>
                {message.text}
              </Text>
            </View>
          ) : null}

          <Button
            label={t("deleteAllDataForParty")}
            onPress={handleDeleteClick}
            variant="danger"
            style={styles.deleteButton}
          />
        </Card>
      </ScrollView>

      <ConfirmDialog
        visible={confirmStep === 1}
        title="Delete Data"
        message="Do you want to delete this party data?"
        onYes={handleFirstConfirm}
        onNo={() => setConfirmStep(0)}
      />
      <ConfirmDialog
        visible={confirmStep === 2}
        title="Delete Data"
        message="Are you sure?"
        onYes={handleFinalConfirm}
        onNo={() => setConfirmStep(0)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
  },
  headerTitle: { ...typography.h3, flex: 1 },
  close: { color: colors.textSecondary, fontSize: 13, fontWeight: "600" },
  scrollContent: { padding: spacing.xl, gap: spacing.lg },
  warningBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    backgroundColor: colors.dangerSurface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  warning: { flex: 1, fontSize: 13, color: colors.danger, lineHeight: 18 },
  fieldLabel: { ...typography.label, marginBottom: spacing.xs },
  mobileHint: { fontSize: 12, color: colors.textMuted, marginTop: spacing.xs },
  messageBox: { borderRadius: radius.sm, padding: spacing.sm, marginTop: spacing.md },
  errorBox: { backgroundColor: colors.dangerSurface },
  successBox: { backgroundColor: colors.successSurface },
  messageText: { fontSize: 13 },
  deleteButton: { marginTop: spacing.lg },
});
