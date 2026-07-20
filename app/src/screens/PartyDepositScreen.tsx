import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { partyDepositApi, PartyDeposit } from "../api/partyDeposit";
import { partyApi, Party } from "../api/party";
import { ApiError } from "../api/client";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { SearchableAutocomplete } from "../components/SearchableAutocomplete";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { useLanguage } from "../i18n/LanguageContext";
import { colors, radius, spacing, typography } from "../theme/theme";

const todayISO = () => new Date().toISOString().slice(0, 10);

// Mirrors PartyDeposit.cs: Party + Date + Deposit amount. The list merges standalone deposits with
// deposits collected at time of Challan creation (IsChalan flag) — matches the original's unified view.
export function PartyDepositScreen({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const [allParties, setAllParties] = useState<Party[]>([]);
  const [allDeposits, setAllDeposits] = useState<PartyDeposit[]>([]);

  const [partyText, setPartyText] = useState("");
  const [selectedPartyId, setSelectedPartyId] = useState<number | null>(null);
  const [depositDate, setDepositDate] = useState(todayISO());
  const [deposit, setDeposit] = useState("");

  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PartyDeposit | null>(null);

  const reload = useCallback(() => {
    partyDepositApi.list().then(setAllDeposits).catch((err) => setMessage({ text: (err as Error).message, isError: true }));
  }, []);

  useEffect(() => {
    partyApi.list("").then(setAllParties);
    reload();
  }, [reload]);

  const reset = () => {
    setPartyText("");
    setSelectedPartyId(null);
    setDeposit("");
    setDepositDate(todayISO());
    setMessage(null);
  };

  const handleSave = async () => {
    // Mirrors ValidData() exact order.
    if (!selectedPartyId) return setMessage({ text: "Enter Valid Party Name", isError: true });
    if (!deposit.trim()) return setMessage({ text: "Enter Deposit", isError: true });

    try {
      const result = await partyDepositApi.create(selectedPartyId, deposit.trim(), depositDate);
      setMessage({ text: result.message, isError: false });
      reset();
      reload();
    } catch (err) {
      setMessage({ text: err instanceof ApiError ? err.message : (err as Error).message, isError: true });
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!pendingDelete) return;
    try {
      await partyDepositApi.remove(pendingDelete.PartyDepositeID);
      reload();
    } finally {
      setPendingDelete(null);
    }
  };

  const partySuggestions = allParties.filter((p) => p.PartyName.toLowerCase().includes(partyText.toLowerCase()));

  // Mirrors Reset(): filters the full list to the selected party client-side (DataView.RowFilter "PartyID = ...").
  const filteredDeposits = selectedPartyId
    ? allDeposits.filter((d) => d.PartyID === selectedPartyId)
    : allDeposits;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t("partyDepositTitle")}</Text>
        <Pressable onPress={onClose}>
          <Text style={styles.close}>{t("close")}</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card>
          <Text style={styles.fieldLabel}>{t("partyName")}</Text>
          <SearchableAutocomplete
            value={partyText}
            isSelected={!!selectedPartyId}
            onChangeText={(txt) => {
              setPartyText(txt.toUpperCase());
              setSelectedPartyId(null);
            }}
            suggestions={partySuggestions}
            getLabel={(p) => `${p.PartyName} (${p.MobileNo1})`}
            onSelect={(p) => {
              setPartyText(p.PartyName);
              setSelectedPartyId(p.PartyID);
            }}
            placeholder="Search party"
          />

          <View style={styles.row2}>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("depositDate")}</Text>
              <TextInput style={styles.input} value={depositDate} onChangeText={setDepositDate} placeholder="YYYY-MM-DD" />
            </View>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("deposit")}</Text>
              <TextInput style={styles.input} value={deposit} onChangeText={setDeposit} keyboardType="decimal-pad" />
            </View>
          </View>

          {message ? (
            <View style={[styles.messageBox, message.isError ? styles.errorBox : styles.successBox]}>
              <Text style={[styles.messageText, { color: message.isError ? colors.danger : colors.success }]}>
                {message.text}
              </Text>
            </View>
          ) : null}

          <View style={styles.formButtons}>
            <Button label={t("reset")} onPress={reset} variant="outline" />
            <Button label={t("save")} onPress={handleSave} />
          </View>
        </Card>

        <Card style={styles.listCard}>
          <FlatList
            data={filteredDeposits}
            keyExtractor={(item) => String(item.PartyDepositeID)}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <View style={styles.rowMain}>
                  <Text style={styles.rowText}>
                    {item.PartyName} — {item.Deposite} on {item.DepositeDate}
                  </Text>
                  <Text style={styles.rowSubText}>
                    {item.IsChalan ? `${t("fromChallan")} #${item.ChalanNo}` : t("standaloneDeposit")}
                  </Text>
                </View>
                <Pressable style={styles.deleteButton} onPress={() => setPendingDelete(item)}>
                  <Ionicons name="trash-outline" size={16} color={colors.danger} />
                </Pressable>
              </View>
            )}
          />
        </Card>
      </ScrollView>

      <ConfirmDialog
        visible={!!pendingDelete}
        title="Party Deposit"
        message="Do you want to delete this deposit?"
        onYes={handleDeleteConfirmed}
        onNo={() => setPendingDelete(null)}
        defaultButton="no"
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
  fieldLabel: { ...typography.label, marginBottom: spacing.xs, marginTop: spacing.sm },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.textPrimary,
    backgroundColor: colors.background,
  },
  row2: { flexDirection: "row", gap: spacing.md },
  col: { flex: 1 },
  messageBox: { borderRadius: radius.sm, padding: spacing.sm, marginTop: spacing.md },
  errorBox: { backgroundColor: colors.dangerSurface },
  successBox: { backgroundColor: colors.successSurface },
  messageText: { fontSize: 13 },
  formButtons: { flexDirection: "row", justifyContent: "flex-end", gap: spacing.sm, marginTop: spacing.lg },
  listCard: { padding: spacing.sm },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.md,
    marginBottom: spacing.xs,
  },
  rowMain: { flex: 1, paddingVertical: 10, paddingHorizontal: spacing.md },
  rowText: { fontSize: 14, color: colors.textPrimary },
  rowSubText: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  deleteButton: { paddingVertical: 8, paddingHorizontal: spacing.md },
});
