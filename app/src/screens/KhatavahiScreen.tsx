import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { khatavahiApi, KhatavahiEntry } from "../api/khatavahi";
import { partyApi, Party } from "../api/party";
import { ApiError } from "../api/client";
import { SearchableAutocomplete } from "../components/SearchableAutocomplete";
import { GujaratiTextInput } from "../components/GujaratiTextInput";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { useLanguage } from "../i18n/LanguageContext";
import { colors, radius, spacing, typography } from "../theme/theme";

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

  const partySuggestions = allParties.filter((p) => p.PartyName.toLowerCase().includes(partyText.toLowerCase()));

  const filteredEntries = selectedPartyId ? entries.filter((e) => e.PartyID === selectedPartyId) : entries;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t("khatavahiTitle")}</Text>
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

          <Text style={styles.fieldLabel}>{t("description")}</Text>
          <GujaratiTextInput
            style={[styles.input, styles.multiline]}
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <View style={styles.row3}>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("date")}</Text>
              <TextInput style={styles.input} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
            </View>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("qty")}</Text>
              <TextInput style={styles.input} value={qty} onChangeText={setQty} keyboardType="number-pad" />
            </View>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("amount")}</Text>
              <TextInput style={styles.input} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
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
            <Button label={editingId != null ? t("update") : t("save")} onPress={handleSave} />
          </View>
        </Card>

        <Card style={styles.listCard}>
          <FlatList
            data={filteredEntries}
            keyExtractor={(item) => String(item.DescriptionID)}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Pressable style={styles.rowMain} onPress={() => handleEdit(item)}>
                  <Text style={styles.rowText}>
                    {item.PartyName} — Qty {item.Qty}, Amount {item.Amount} ({item.DescriptionDate})
                  </Text>
                  {item.KhatavahiDescription ? <Text style={styles.rowSubText}>{item.KhatavahiDescription}</Text> : null}
                </Pressable>
                <Pressable style={styles.deleteButton} onPress={() => handleDelete(item)}>
                  <Ionicons name="trash-outline" size={16} color={colors.danger} />
                </Pressable>
              </View>
            )}
          />
        </Card>
      </ScrollView>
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
  multiline: { minHeight: 60, textAlignVertical: "top" },
  row3: { flexDirection: "row", gap: spacing.sm },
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
