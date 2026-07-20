import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { partyApi, Party, PartyInput } from "../api/party";
import { ApiError } from "../api/client";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { SearchableAutocomplete } from "../components/SearchableAutocomplete";
import { GujaratiTextInput } from "../components/GujaratiTextInput";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { useLanguage } from "../i18n/LanguageContext";
import { colors, radius, spacing, typography } from "../theme/theme";

const EMPTY_FORM: PartyInput = {
  partyName: "",
  address: "",
  mobileNo1: "",
  mobileNo2: "",
  identityNo: "",
  identityName: "",
  idProofType: "",
  defenceNo: "",
};

// Mirrors PartyMaster.cs. Note the replicated original bug: IDProofType is saved from the
// Defence No. field's value, not the ID Proof Type field — same on this screen (see api/party.ts).
export function PartyMasterScreen({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const [parties, setParties] = useState<Party[]>([]);
  const [form, setForm] = useState<PartyInput>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingOriginalMobile, setEditingOriginalMobile] = useState("");
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Party | null>(null);

  const reload = useCallback(() => {
    partyApi.list("").then(setParties).catch((err) => setMessage({ text: (err as Error).message, isError: true }));
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const setField = (key: keyof PartyInput) => (value: string) => {
    setForm((f) => ({ ...f, [key]: key === "address" ? value : value.toUpperCase() }));
    setMessage(null);
  };

  const reset = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setEditingOriginalMobile("");
    setMessage(null);
  };

  const handleSave = async () => {
    // Mirrors ValidData() exact order.
    if (!form.partyName.trim()) return setMessage({ text: "Enter Party Name", isError: true });
    if (!form.mobileNo1.trim()) return setMessage({ text: "Enter Mobile No. 1", isError: true });
    if (form.mobileNo1.trim().length < 10) return setMessage({ text: "Enter Valid Mobile No. 1", isError: true });
    if (form.mobileNo2.trim() && form.mobileNo2.trim().length < 10)
      return setMessage({ text: "Enter Valid Mobile No. 2", isError: true });

    try {
      if (editingId == null) {
        const result = await partyApi.create(form);
        setMessage({ text: result.message, isError: false });
      } else {
        const result = await partyApi.update(editingId, {
          ...form,
          editedMobileNo1: editingOriginalMobile || form.mobileNo1,
        });
        setMessage({ text: result.message || "Party Updated Successfully", isError: false });
      }
      reset();
      reload();
    } catch (err) {
      setMessage({ text: err instanceof ApiError ? err.message : (err as Error).message, isError: true });
    }
  };

  const handleEdit = (p: Party) => {
    setEditingId(p.PartyID);
    setEditingOriginalMobile(p.MobileNo1);
    setForm({
      partyName: p.PartyName,
      address: p.ResidenceAddress,
      mobileNo1: p.MobileNo1,
      mobileNo2: p.MobileNo2 ?? "",
      identityNo: p.IdentityNo ?? "",
      identityName: p.IdentityName ?? "",
      idProofType: p.IDProofType ?? "",
      defenceNo: p.DefenceNo ?? "",
    });
    setMessage(null);
  };

  const handleDeleteConfirmed = async () => {
    if (!pendingDelete) return;
    try {
      const result = await partyApi.remove(pendingDelete.PartyID);
      setMessage({ text: result.message, isError: false });
      reset();
      reload();
    } catch (err) {
      setMessage({ text: (err as Error).message, isError: true });
    } finally {
      setPendingDelete(null);
    }
  };

  const filtered = form.partyName && editingId == null
    ? parties.filter((p) => p.PartyName.toLowerCase().includes(form.partyName.toLowerCase()))
    : parties;

  // Lets the Party Name field double as a search-and-load box (like every other screen's party
  // field): pick an existing party from the dropdown to edit it, or just keep typing to create new.
  const partySuggestions = parties.filter((p) => p.PartyName.toLowerCase().includes(form.partyName.toLowerCase()));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t("partyMasterTitle")}</Text>
        <Pressable onPress={onClose}>
          <Text style={styles.close}>{t("close")}</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card>
          <Text style={styles.fieldLabel}>{t("partyName")}</Text>
          <SearchableAutocomplete
            value={form.partyName}
            isSelected={editingId != null}
            onChangeText={setField("partyName")}
            suggestions={partySuggestions}
            getLabel={(p) => `${p.PartyName} (${p.MobileNo1})`}
            onSelect={handleEdit}
            placeholder="Search or type a new party name"
          />

          <Text style={styles.fieldLabel}>{t("address")}</Text>
          <GujaratiTextInput
            style={[styles.input, styles.multiline]}
            value={form.address}
            onChangeText={setField("address")}
            multiline
            autoCapitalize="characters"
          />

          <View style={styles.row2}>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("mobileNo1")}</Text>
              <TextInput style={styles.input} value={form.mobileNo1} onChangeText={setField("mobileNo1")} keyboardType="number-pad" maxLength={10} />
            </View>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("mobileNo2")}</Text>
              <TextInput style={styles.input} value={form.mobileNo2} onChangeText={setField("mobileNo2")} keyboardType="number-pad" maxLength={10} />
            </View>
          </View>

          <View style={styles.row2}>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("identityName")}</Text>
              <GujaratiTextInput style={styles.input} value={form.identityName} onChangeText={setField("identityName")} autoCapitalize="characters" />
            </View>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("identityNo")}</Text>
              <TextInput style={styles.input} value={form.identityNo} onChangeText={setField("identityNo")} autoCapitalize="characters" />
            </View>
          </View>

          <View style={styles.row2}>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("idProofType")}</Text>
              <GujaratiTextInput style={styles.input} value={form.idProofType} onChangeText={setField("idProofType")} autoCapitalize="characters" />
            </View>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("idProofNo")}</Text>
              <TextInput style={styles.input} value={form.defenceNo} onChangeText={setField("defenceNo")} autoCapitalize="characters" />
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
            data={filtered}
            keyExtractor={(item) => String(item.PartyID)}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Pressable style={styles.rowMain} onPress={() => handleEdit(item)}>
                  <Text style={styles.rowText}>{item.PartyName}</Text>
                  <Text style={styles.rowSubText}>{item.MobileNo1}</Text>
                </Pressable>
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
        title="Party"
        message="Do you want to delete this party?"
        onYes={handleDeleteConfirmed}
        onNo={() => setPendingDelete(null)}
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
  multiline: { minHeight: 60, textAlignVertical: "top" },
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
  rowText: { fontSize: 14, color: colors.textPrimary, fontWeight: "600" },
  rowSubText: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  deleteButton: { paddingVertical: 8, paddingHorizontal: spacing.md },
});
