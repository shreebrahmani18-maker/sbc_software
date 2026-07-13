import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from "react-native";
import { partyDepositApi, PartyDeposit } from "../api/partyDeposit";
import { partyApi, Party } from "../api/party";
import { ApiError } from "../api/client";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { SearchableAutocomplete } from "../components/SearchableAutocomplete";
import { useLanguage } from "../i18n/LanguageContext";

const NAVY = "#1B3A76";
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

  const partySuggestions = partyText && !selectedPartyId
    ? allParties.filter((p) => p.PartyName.toLowerCase().includes(partyText.toLowerCase()))
    : [];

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

      <View style={styles.form}>
        <Text style={styles.label}>{t("partyName")}</Text>
        <SearchableAutocomplete
          value={partyText}
          isSelected={!!selectedPartyId}
          onChangeText={(t) => {
            setPartyText(t.toUpperCase());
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
            <Text style={styles.label}>{t("depositDate")}</Text>
            <TextInput style={styles.input} value={depositDate} onChangeText={setDepositDate} placeholder="YYYY-MM-DD" />
          </View>
          <View style={styles.col}>
            <Text style={styles.label}>{t("deposit")}</Text>
            <TextInput style={styles.input} value={deposit} onChangeText={setDeposit} keyboardType="decimal-pad" />
          </View>
        </View>

        {message ? (
          <Text style={[styles.message, message.isError ? styles.error : styles.success]}>{message.text}</Text>
        ) : null}

        <View style={styles.formButtons}>
          <Pressable style={styles.buttonSecondary} onPress={reset}>
            <Text style={styles.buttonSecondaryText}>{t("reset")}</Text>
          </Pressable>
          <Pressable style={styles.button} onPress={handleSave}>
            <Text style={styles.buttonText}>{t("save")}</Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={filteredDeposits}
        keyExtractor={(item) => String(item.PartyDepositeID)}
        style={styles.list}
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
              <Text style={styles.deleteButtonText}>{t("delete")}</Text>
            </Pressable>
          </View>
        )}
      />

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
  container: { flex: 1, backgroundColor: "#e6e6e6" },
  header: { backgroundColor: NAVY, paddingVertical: 14, paddingHorizontal: 18, flexDirection: "row", alignItems: "center" },
  headerTitle: { color: "white", fontSize: 16, fontWeight: "700", flex: 1 },
  close: { color: "white", fontSize: 13, textDecorationLine: "underline" },
  form: { backgroundColor: "white", padding: 16, margin: 12, borderRadius: 6, borderWidth: 1, borderColor: "#ddd" },
  label: { fontSize: 13, color: "#555", marginTop: 8, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 4, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
  row2: { flexDirection: "row", gap: 12 },
  col: { flex: 1 },
  message: { marginTop: 8, fontSize: 13 },
  error: { color: "#c0392b" },
  success: { color: "#1e8449" },
  formButtons: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 12 },
  button: { backgroundColor: NAVY, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 4 },
  buttonText: { color: "white", fontWeight: "700" },
  buttonSecondary: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 4, borderWidth: 1, borderColor: NAVY },
  buttonSecondaryText: { color: NAVY, fontWeight: "600" },
  list: { flex: 1, marginHorizontal: 12, marginBottom: 12 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 4,
    paddingVertical: 4,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: "#eee",
  },
  rowMain: { flex: 1, paddingVertical: 10, paddingHorizontal: 12 },
  rowText: { fontSize: 14, color: "#222" },
  rowSubText: { fontSize: 12, color: "#777", marginTop: 2 },
  deleteButton: { paddingVertical: 8, paddingHorizontal: 12 },
  deleteButtonText: { color: "#c0392b", fontSize: 13 },
});
