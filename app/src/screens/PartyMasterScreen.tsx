import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from "react-native";
import { partyApi, Party, PartyInput } from "../api/party";
import { ApiError } from "../api/client";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { GujaratiTextInput } from "../components/GujaratiTextInput";
import { useLanguage } from "../i18n/LanguageContext";

const NAVY = "#1B3A76";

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

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t("partyMasterTitle")}</Text>
        <Pressable onPress={onClose}>
          <Text style={styles.close}>{t("close")}</Text>
        </Pressable>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>{t("partyName")}</Text>
        <GujaratiTextInput style={styles.input} value={form.partyName} onChangeText={setField("partyName")} autoCapitalize="characters" />

        <Text style={styles.label}>{t("address")}</Text>
        <GujaratiTextInput
          style={[styles.input, styles.multiline]}
          value={form.address}
          onChangeText={setField("address")}
          multiline
          autoCapitalize="characters"
        />

        <View style={styles.row2}>
          <View style={styles.col}>
            <Text style={styles.label}>{t("mobileNo1")}</Text>
            <TextInput style={styles.input} value={form.mobileNo1} onChangeText={setField("mobileNo1")} keyboardType="number-pad" maxLength={10} />
          </View>
          <View style={styles.col}>
            <Text style={styles.label}>{t("mobileNo2")}</Text>
            <TextInput style={styles.input} value={form.mobileNo2} onChangeText={setField("mobileNo2")} keyboardType="number-pad" maxLength={10} />
          </View>
        </View>

        <View style={styles.row2}>
          <View style={styles.col}>
            <Text style={styles.label}>{t("identityName")}</Text>
            <GujaratiTextInput style={styles.input} value={form.identityName} onChangeText={setField("identityName")} autoCapitalize="characters" />
          </View>
          <View style={styles.col}>
            <Text style={styles.label}>{t("identityNo")}</Text>
            <TextInput style={styles.input} value={form.identityNo} onChangeText={setField("identityNo")} autoCapitalize="characters" />
          </View>
        </View>

        <View style={styles.row2}>
          <View style={styles.col}>
            <Text style={styles.label}>{t("idProofType")}</Text>
            <GujaratiTextInput style={styles.input} value={form.idProofType} onChangeText={setField("idProofType")} autoCapitalize="characters" />
          </View>
          <View style={styles.col}>
            <Text style={styles.label}>{t("idProofNo")}</Text>
            <TextInput style={styles.input} value={form.defenceNo} onChangeText={setField("defenceNo")} autoCapitalize="characters" />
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
        data={filtered}
        keyExtractor={(item) => String(item.PartyID)}
        style={styles.list}
        renderItem={({ item }) => (
          <View style={styles.rowItem}>
            <Pressable style={styles.rowMain} onPress={() => handleEdit(item)}>
              <Text style={styles.rowText}>{item.PartyName}</Text>
              <Text style={styles.rowSubText}>{item.MobileNo1}</Text>
            </Pressable>
            <Pressable style={styles.deleteButton} onPress={() => setPendingDelete(item)}>
              <Text style={styles.deleteButtonText}>{t("delete")}</Text>
            </Pressable>
          </View>
        )}
      />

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
  container: { flex: 1, backgroundColor: "#e6e6e6" },
  header: { backgroundColor: NAVY, paddingVertical: 14, paddingHorizontal: 18, flexDirection: "row", alignItems: "center" },
  headerTitle: { color: "white", fontSize: 16, fontWeight: "700", flex: 1 },
  close: { color: "white", fontSize: 13, textDecorationLine: "underline" },
  form: { backgroundColor: "white", padding: 16, margin: 12, borderRadius: 6, borderWidth: 1, borderColor: "#ddd" },
  label: { fontSize: 13, color: "#555", marginTop: 8, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 4, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
  multiline: { minHeight: 60, textAlignVertical: "top" },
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
  rowItem: {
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
  rowText: { fontSize: 14, color: "#222", fontWeight: "600" },
  rowSubText: { fontSize: 12, color: "#777", marginTop: 2 },
  deleteButton: { paddingVertical: 8, paddingHorizontal: 12 },
  deleteButtonText: { color: "#c0392b", fontSize: 13 },
});
