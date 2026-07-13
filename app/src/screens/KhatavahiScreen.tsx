import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from "react-native";
import { khatavahiApi, KhatavahiEntry } from "../api/khatavahi";
import { partyApi, Party } from "../api/party";
import { ApiError } from "../api/client";
import { SearchableAutocomplete } from "../components/SearchableAutocomplete";
import { GujaratiTextInput } from "../components/GujaratiTextInput";
import { useLanguage } from "../i18n/LanguageContext";

const NAVY = "#1B3A76";
const todayISO = () => new Date().toISOString().slice(0, 10);

// Mirrors KhatavahiDescription.cs: free-form ledger note per party (Qty + Amount + Description text).
// No confirmation dialog on delete in the original, and entries are NOT scoped by financial year — matches.
export function KhatavahiScreen({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const [allParties, setAllParties] = useState<Party[]>([]);
  const [entries, setEntries] = useState<KhatavahiEntry[]>([]);

  const [partyText, setPartyText] = useState("");
  const [selectedPartyId, setSelectedPartyId] = useState<number | null>(null);
  const [date, setDate] = useState(todayISO());
  const [description, setDescription] = useState("");
  const [qty, setQty] = useState("");
  const [amount, setAmount] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const reload = useCallback(() => {
    khatavahiApi.list().then(setEntries).catch((err) => setMessage({ text: (err as Error).message, isError: true }));
  }, []);

  useEffect(() => {
    partyApi.list("").then(setAllParties);
    reload();
  }, [reload]);

  const reset = () => {
    setPartyText("");
    setSelectedPartyId(null);
    setDate(todayISO());
    setDescription("");
    setQty("");
    setAmount("");
    setEditingId(null);
    setMessage(null);
  };

  const handleSave = async () => {
    // Mirrors ValidData() exact order.
    if (!selectedPartyId) return setMessage({ text: "Enter Valid Party Name", isError: true });
    if (!qty.trim()) return setMessage({ text: "Enter Qty", isError: true });
    if (!amount.trim()) return setMessage({ text: "Enter Amount", isError: true });

    try {
      if (editingId == null) {
        const result = await khatavahiApi.create(selectedPartyId, description, Number(qty), amount, date);
        setMessage({ text: result.message, isError: false });
      } else {
        const result = await khatavahiApi.update(editingId, selectedPartyId, description, Number(qty), amount, date);
        setMessage({ text: result.message, isError: false });
      }
      reset();
      reload();
    } catch (err) {
      setMessage({ text: err instanceof ApiError ? err.message : (err as Error).message, isError: true });
    }
  };

  const handleEdit = (entry: KhatavahiEntry) => {
    setEditingId(entry.DescriptionID);
    setSelectedPartyId(entry.PartyID);
    setPartyText(entry.PartyName);
    setDate(entry.DescriptionDate);
    setDescription(entry.KhatavahiDescription ?? "");
    setQty(String(entry.Qty));
    setAmount(String(entry.Amount));
    setMessage(null);
  };

  // Mirrors the original: delete has no confirmation dialog on this screen.
  const handleDelete = async (entry: KhatavahiEntry) => {
    await khatavahiApi.remove(entry.DescriptionID);
    reload();
  };

  const partySuggestions = partyText && !selectedPartyId
    ? allParties.filter((p) => p.PartyName.toLowerCase().includes(partyText.toLowerCase()))
    : [];

  const filteredEntries = selectedPartyId ? entries.filter((e) => e.PartyID === selectedPartyId) : entries;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t("khatavahiTitle")}</Text>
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

        <Text style={styles.label}>{t("description")}</Text>
        <GujaratiTextInput
          style={[styles.input, styles.multiline]}
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <View style={styles.row3}>
          <View style={styles.col}>
            <Text style={styles.label}>{t("date")}</Text>
            <TextInput style={styles.input} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
          </View>
          <View style={styles.col}>
            <Text style={styles.label}>{t("qty")}</Text>
            <TextInput style={styles.input} value={qty} onChangeText={setQty} keyboardType="number-pad" />
          </View>
          <View style={styles.col}>
            <Text style={styles.label}>{t("amount")}</Text>
            <TextInput style={styles.input} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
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
            <Text style={styles.buttonText}>{editingId != null ? t("update") : t("save")}</Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={filteredEntries}
        keyExtractor={(item) => String(item.DescriptionID)}
        style={styles.list}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Pressable style={styles.rowMain} onPress={() => handleEdit(item)}>
              <Text style={styles.rowText}>
                {item.PartyName} — Qty {item.Qty}, Amount {item.Amount} ({item.DescriptionDate})
              </Text>
              {item.KhatavahiDescription ? <Text style={styles.rowSubText}>{item.KhatavahiDescription}</Text> : null}
            </Pressable>
            <Pressable style={styles.deleteButton} onPress={() => handleDelete(item)}>
              <Text style={styles.deleteButtonText}>{t("delete")}</Text>
            </Pressable>
          </View>
        )}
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
  multiline: { minHeight: 60, textAlignVertical: "top" },
  row3: { flexDirection: "row", gap: 10 },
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
