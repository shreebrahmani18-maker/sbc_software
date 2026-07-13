import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from "react-native";
import { itemApi, Item } from "../api/item";
import { plateSizeApi, PlateSize } from "../api/plateSize";
import { ApiError } from "../api/client";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { SearchableAutocomplete } from "../components/SearchableAutocomplete";
import { GujaratiTextInput } from "../components/GujaratiTextInput";
import { useLanguage } from "../i18n/LanguageContext";

const NAVY = "#1B3A76";

// Mirrors ItemMaster.cs: Item Name + Size (must resolve to a real SizeID, with inline "create size" flow) + Rate + Stock.
export function ItemMasterScreen({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const [items, setItems] = useState<Item[]>([]);
  const [sizes, setSizes] = useState<PlateSize[]>([]);

  const [itemName, setItemName] = useState("");
  const [sizeText, setSizeText] = useState("");
  const [selectedSizeId, setSelectedSizeId] = useState<number | null>(null);
  const [rate, setRate] = useState("");
  const [stock, setStock] = useState("");

  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const [editingOriginalName, setEditingOriginalName] = useState("");
  const [editingOriginalSizeId, setEditingOriginalSizeId] = useState<number | null>(null);

  const [creatingSize, setCreatingSize] = useState(false);
  const [newSizeText, setNewSizeText] = useState("");

  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Item | null>(null);

  const reloadItems = useCallback(() => {
    itemApi.list("").then(setItems).catch((err) => setMessage({ text: (err as Error).message, isError: true }));
  }, []);
  const reloadSizes = useCallback(() => {
    plateSizeApi.list().then(setSizes);
  }, []);

  useEffect(() => {
    reloadItems();
    reloadSizes();
  }, [reloadItems, reloadSizes]);

  const reset = () => {
    setItemName("");
    setSizeText("");
    setSelectedSizeId(null);
    setRate("");
    setStock("");
    setEditingItemId(null);
    setEditingOriginalName("");
    setEditingOriginalSizeId(null);
    setCreatingSize(false);
    setNewSizeText("");
    setMessage(null);
  };

  const handleSave = async () => {
    // Mirrors ValidData() exact order: Item Name -> valid Size -> Rate.
    if (!itemName.trim()) return setMessage({ text: "Enter Item Name", isError: true });
    if (!selectedSizeId) return setMessage({ text: "Select Valid Size", isError: true });
    if (!rate.trim()) return setMessage({ text: "Enter Rate", isError: true });

    try {
      if (editingItemId == null) {
        const result = await itemApi.create(itemName.trim(), selectedSizeId, rate.trim(), stock.trim() || "0");
        setMessage({ text: result.message, isError: false });
      } else {
        const result = await itemApi.update(
          editingItemId,
          itemName.trim(),
          selectedSizeId,
          editingOriginalSizeId ?? selectedSizeId,
          editingOriginalName || itemName.trim(),
          rate.trim(),
          stock.trim() || "0"
        );
        setMessage({ text: result.message, isError: false });
      }
      reset();
      reloadItems();
    } catch (err) {
      setMessage({ text: err instanceof ApiError ? err.message : (err as Error).message, isError: true });
    }
  };

  const handleEdit = (item: Item) => {
    setEditingItemId(item.ItemID);
    setEditingOriginalName(item.ItemName);
    setEditingOriginalSizeId(item.SizeID);
    setItemName(item.ItemName);
    setSizeText(item.Size);
    setSelectedSizeId(item.SizeID);
    setRate(String(item.Rate));
    setStock(item.ItemStock != null ? String(item.ItemStock) : "");
    setMessage(null);
  };

  const handleDeleteConfirmed = async () => {
    if (!pendingDelete) return;
    try {
      const result = await itemApi.remove(pendingDelete.ItemID);
      setMessage({ text: result.message, isError: false });
      reset();
      reloadItems();
    } catch (err) {
      setMessage({ text: (err as Error).message, isError: true });
    } finally {
      setPendingDelete(null);
    }
  };

  const handleCreateSize = async () => {
    if (!newSizeText.trim()) return;
    try {
      const result = await plateSizeApi.create(newSizeText.trim());
      setSizeText(newSizeText.trim());
      setSelectedSizeId(result.sizeId);
      setCreatingSize(false);
      setNewSizeText("");
      reloadSizes();
    } catch (err) {
      setMessage({ text: err instanceof ApiError ? err.message : (err as Error).message, isError: true });
    }
  };

  const sizeSuggestions = sizeText
    ? sizes.filter((s) => s.Size.toLowerCase().startsWith(sizeText.toLowerCase()))
    : [];

  const filteredItems = itemName && editingItemId == null
    ? items.filter((i) => i.ItemName.toLowerCase().includes(itemName.toLowerCase()))
    : items;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t("itemMasterTitle")}</Text>
        <Pressable onPress={onClose}>
          <Text style={styles.close}>{t("close")}</Text>
        </Pressable>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>{t("itemName")}</Text>
        <GujaratiTextInput
          style={styles.input}
          value={itemName}
          onChangeText={(txt) => {
            setItemName(txt.toUpperCase());
            setMessage(null);
          }}
          autoCapitalize="characters"
        />

        <Text style={styles.label}>{t("size")}</Text>
        <SearchableAutocomplete
          value={sizeText}
          isSelected={!!selectedSizeId && sizeText === sizes.find((s) => s.SizeID === selectedSizeId)?.Size}
          onChangeText={(t) => {
            setSizeText(t.toUpperCase());
            setSelectedSizeId(null);
            setMessage(null);
          }}
          suggestions={sizeSuggestions}
          getLabel={(s) => s.Size}
          onSelect={(s) => {
            setSizeText(s.Size);
            setSelectedSizeId(s.SizeID);
          }}
          placeholder={t("typeOrSelectSize")}
          footer={
            sizeText && sizeSuggestions.length === 0 ? (
              <Pressable
                style={styles.createSizeRow}
                onPress={() => {
                  setNewSizeText(sizeText);
                  setCreatingSize(true);
                }}
              >
                <Text style={styles.createSizeText}>{t("createNewSizePrefix")} "{sizeText}"</Text>
              </Pressable>
            ) : null
          }
        />

        {creatingSize ? (
          <View style={styles.inlineCreate}>
            <GujaratiTextInput
              style={[styles.input, { flex: 1 }]}
              value={newSizeText}
              onChangeText={(txt) => setNewSizeText(txt.toUpperCase())}
              autoCapitalize="characters"
            />
            <Pressable style={styles.button} onPress={handleCreateSize}>
              <Text style={styles.buttonText}>{t("addSize")}</Text>
            </Pressable>
            <Pressable style={styles.buttonSecondary} onPress={() => setCreatingSize(false)}>
              <Text style={styles.buttonSecondaryText}>{t("cancel")}</Text>
            </Pressable>
          </View>
        ) : null}

        <Text style={styles.label}>{t("rate")}</Text>
        <TextInput
          style={styles.input}
          value={rate}
          onChangeText={setRate}
          keyboardType="decimal-pad"
        />

        <Text style={styles.label}>{t("stock")}</Text>
        <TextInput style={styles.input} value={stock} onChangeText={setStock} keyboardType="number-pad" />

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
        data={filteredItems}
        keyExtractor={(item) => String(item.ItemID)}
        style={styles.list}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Pressable style={styles.rowMain} onPress={() => handleEdit(item)}>
              <Text style={styles.rowText}>{item.ItemName}</Text>
              <Text style={styles.rowSubText}>
                {item.Size} · Rate {item.Rate}
                {item.ItemStock != null ? ` · Stock ${item.ItemStock}` : ""}
              </Text>
            </Pressable>
            <Pressable style={styles.deleteButton} onPress={() => setPendingDelete(item)}>
              <Text style={styles.deleteButtonText}>{t("delete")}</Text>
            </Pressable>
          </View>
        )}
      />

      <ConfirmDialog
        visible={!!pendingDelete}
        title="Item"
        message="Do you want to delete this item?"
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
  form: { backgroundColor: "white", padding: 16, margin: 12, borderRadius: 6, borderWidth: 1, borderColor: "#ddd", gap: 4 },
  label: { fontSize: 13, color: "#555", marginTop: 8, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 4, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
  message: { marginTop: 8, fontSize: 13 },
  error: { color: "#c0392b" },
  success: { color: "#1e8449" },
  formButtons: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 12 },
  button: { backgroundColor: NAVY, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 4 },
  buttonText: { color: "white", fontWeight: "700" },
  buttonSecondary: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 4, borderWidth: 1, borderColor: NAVY },
  buttonSecondaryText: { color: NAVY, fontWeight: "600" },
  createSizeRow: { paddingVertical: 10, paddingHorizontal: 12, backgroundColor: "#f0f4fb" },
  createSizeText: { color: NAVY, fontSize: 13, fontWeight: "600" },
  inlineCreate: { flexDirection: "row", gap: 8, marginTop: 8, alignItems: "center" },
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
  rowText: { fontSize: 14, color: "#222", fontWeight: "600" },
  rowSubText: { fontSize: 12, color: "#777", marginTop: 2 },
  deleteButton: { paddingVertical: 8, paddingHorizontal: 12 },
  deleteButtonText: { color: "#c0392b", fontSize: 13 },
});
