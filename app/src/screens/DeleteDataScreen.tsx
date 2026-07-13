import React, { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { deleteDataApi } from "../api/deleteData";
import { partyApi, Party } from "../api/party";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { SearchableAutocomplete } from "../components/SearchableAutocomplete";
import { useLanguage } from "../i18n/LanguageContext";

const NAVY = "#1B3A76";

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

  const partySuggestions = partyText && !selectedParty
    ? allParties.filter((p) => p.PartyName.toLowerCase().includes(partyText.toLowerCase()))
    : [];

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

      <View style={styles.form}>
        <Text style={styles.warning}>{t("deleteWarning")}</Text>

        <Text style={styles.label}>{t("partyName")}</Text>
        <SearchableAutocomplete
          value={partyText}
          isSelected={!!selectedParty}
          onChangeText={(t) => {
            setPartyText(t.toUpperCase());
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
          <Text style={[styles.message, message.isError ? styles.error : styles.success]}>{message.text}</Text>
        ) : null}

        <Pressable style={styles.deleteButton} onPress={handleDeleteClick}>
          <Text style={styles.deleteButtonText}>{t("deleteAllDataForParty")}</Text>
        </Pressable>
      </View>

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
  container: { flex: 1, backgroundColor: "#e6e6e6" },
  header: { backgroundColor: NAVY, paddingVertical: 14, paddingHorizontal: 18, flexDirection: "row", alignItems: "center" },
  headerTitle: { color: "white", fontSize: 16, fontWeight: "700", flex: 1 },
  close: { color: "white", fontSize: 13, textDecorationLine: "underline" },
  form: { backgroundColor: "white", padding: 16, margin: 12, borderRadius: 6, borderWidth: 1, borderColor: "#ddd" },
  warning: { fontSize: 13, color: "#c0392b", marginBottom: 12, lineHeight: 18 },
  label: { fontSize: 13, color: "#555", marginTop: 8, marginBottom: 4 },
  mobileHint: { fontSize: 12, color: "#777", marginTop: 4 },
  message: { marginTop: 8, fontSize: 13 },
  error: { color: "#c0392b" },
  success: { color: "#1e8449" },
  deleteButton: {
    backgroundColor: "#c0392b",
    paddingVertical: 12,
    borderRadius: 4,
    alignItems: "center",
    marginTop: 16,
  },
  deleteButtonText: { color: "white", fontWeight: "700" },
});
