import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { itemApi, Item } from "../api/item";
import { plateSizeApi, PlateSize } from "../api/plateSize";
import { ApiError } from "../api/client";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { SearchableAutocomplete } from "../components/SearchableAutocomplete";
import { GujaratiTextInput } from "../components/GujaratiTextInput";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { useLanguage } from "../i18n/LanguageContext";
import { colors, radius, spacing, typography } from "../theme/theme";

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

  const sizeSuggestions = sizes.filter((s) => s.Size.toLowerCase().startsWith(sizeText.toLowerCase()));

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

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card>
          <Text style={styles.fieldLabel}>{t("itemName")}</Text>
          <GujaratiTextInput
            style={styles.input}
            value={itemName}
            onChangeText={(txt) => {
              setItemName(txt.toUpperCase());
              setMessage(null);
            }}
            autoCapitalize="characters"
          />

          <Text style={styles.fieldLabel}>{t("size")}</Text>
          <SearchableAutocomplete
            value={sizeText}
            isSelected={!!selectedSizeId && sizeText === sizes.find((s) => s.SizeID === selectedSizeId)?.Size}
            onChangeText={(txt) => {
              setSizeText(txt.toUpperCase());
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
              <Button label={t("addSize")} onPress={handleCreateSize} size="sm" />
              <Button label={t("cancel")} onPress={() => setCreatingSize(false)} variant="outline" size="sm" />
            </View>
          ) : null}

          <Text style={styles.fieldLabel}>{t("rate")}</Text>
          <TextInput style={styles.input} value={rate} onChangeText={setRate} keyboardType="decimal-pad" />

          <Text style={styles.fieldLabel}>{t("stock")}</Text>
          <TextInput style={styles.input} value={stock} onChangeText={setStock} keyboardType="number-pad" />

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
            data={filteredItems}
            keyExtractor={(item) => String(item.ItemID)}
            scrollEnabled={false}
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
                  <Ionicons name="trash-outline" size={16} color={colors.danger} />
                </Pressable>
              </View>
            )}
          />
        </Card>
      </ScrollView>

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
  messageBox: { borderRadius: radius.sm, padding: spacing.sm, marginTop: spacing.md },
  errorBox: { backgroundColor: colors.dangerSurface },
  successBox: { backgroundColor: colors.successSurface },
  messageText: { fontSize: 13 },
  formButtons: { flexDirection: "row", justifyContent: "flex-end", gap: spacing.sm, marginTop: spacing.lg },
  createSizeRow: { paddingVertical: 10, paddingHorizontal: spacing.md, backgroundColor: colors.primarySurface, borderRadius: radius.sm, marginTop: 4 },
  createSizeText: { color: colors.textPrimary, fontSize: 13, fontWeight: "600" },
  inlineCreate: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.sm, alignItems: "center" },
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
