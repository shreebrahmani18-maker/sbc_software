import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from "react-native";
import { plateSizeApi, PlateSize } from "../api/plateSize";
import { ApiError } from "../api/client";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { GujaratiTextInput } from "../components/GujaratiTextInput";
import { useLanguage } from "../i18n/LanguageContext";

const NAVY = "#1B3A76";

// Mirrors PlateSizeMaster.cs: single "Size" field, insert/update/delete against SizeMasterGet/Insert/Update/Delete.
export function PlateSizeScreen({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const [allSizes, setAllSizes] = useState<PlateSize[]>([]);
  const [sizeText, setSizeText] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingOriginalSize, setEditingOriginalSize] = useState<string>("");
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PlateSize | null>(null);

  const reload = useCallback(() => {
    plateSizeApi
      .list()
      .then(setAllSizes)
      .catch((err) => setMessage({ text: (err as Error).message, isError: true }));
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const reset = () => {
    setSizeText("");
    setEditingId(null);
    setEditingOriginalSize("");
    setMessage(null);
  };

  const handleSave = async () => {
    if (!sizeText.trim()) {
      // Mirrors ValidData(): "Enter Plate Size"
      setMessage({ text: "Enter Plate Size", isError: true });
      return;
    }
    try {
      if (editingId == null) {
        const result = await plateSizeApi.create(sizeText.trim());
        setMessage({ text: result.message, isError: false });
      } else {
        const result = await plateSizeApi.update(editingId, sizeText.trim(), editingOriginalSize);
        setMessage({ text: result.message, isError: false });
      }
      reset();
      reload();
    } catch (err) {
      if (err instanceof ApiError) {
        setMessage({ text: err.message, isError: true });
      } else {
        setMessage({ text: (err as Error).message, isError: true });
      }
    }
  };

  const handleEdit = (item: PlateSize) => {
    setEditingId(item.SizeID);
    setEditingOriginalSize(item.Size);
    setSizeText(item.Size);
    setMessage(null);
  };

  const handleDeleteConfirmed = async () => {
    if (!pendingDelete) return;
    try {
      const result = await plateSizeApi.remove(pendingDelete.SizeID);
      setMessage({ text: result.message, isError: false });
      reset();
      reload();
    } catch (err) {
      setMessage({ text: (err as Error).message, isError: true });
    } finally {
      setPendingDelete(null);
    }
  };

  // Mirrors FindSize(): client-side prefix filter over the full per-company list.
  const filtered = sizeText
    ? allSizes.filter((s) => s.Size.toLowerCase().startsWith(sizeText.toLowerCase()) && s.SizeID !== editingId)
    : allSizes;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t("plateSizeTitle")}</Text>
        <Pressable onPress={onClose}>
          <Text style={styles.close}>{t("close")}</Text>
        </Pressable>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>{editingId != null ? t("editingSize") : t("newSize")}</Text>
        <GujaratiTextInput
          style={styles.input}
          value={sizeText}
          onChangeText={(txt) => {
            setSizeText(txt.toUpperCase());
            setMessage(null);
          }}
          onSubmitEditing={handleSave}
          placeholder="Enter plate size"
          autoCapitalize="characters"
        />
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
        keyExtractor={(item) => String(item.SizeID)}
        style={styles.list}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Pressable style={styles.rowMain} onPress={() => handleEdit(item)}>
              <Text style={styles.rowText}>{item.Size}</Text>
            </Pressable>
            <Pressable style={styles.deleteButton} onPress={() => setPendingDelete(item)}>
              <Text style={styles.deleteButtonText}>{t("delete")}</Text>
            </Pressable>
          </View>
        )}
      />

      <ConfirmDialog
        visible={!!pendingDelete}
        title="Plate Size"
        message="Do you want to delete this plate size?"
        onYes={handleDeleteConfirmed}
        onNo={() => setPendingDelete(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#e6e6e6" },
  header: {
    backgroundColor: NAVY,
    paddingVertical: 14,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
  },
  headerTitle: { color: "white", fontSize: 16, fontWeight: "700", flex: 1 },
  close: { color: "white", fontSize: 13, textDecorationLine: "underline" },
  form: { backgroundColor: "white", padding: 16, margin: 12, borderRadius: 6, borderWidth: 1, borderColor: "#ddd" },
  label: { fontSize: 13, color: "#555", marginBottom: 6 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 4, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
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
  deleteButton: { paddingVertical: 8, paddingHorizontal: 12 },
  deleteButtonText: { color: "#c0392b", fontSize: 13 },
});
