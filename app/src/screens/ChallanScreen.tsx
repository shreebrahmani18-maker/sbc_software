import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { challanApi, ChallanDetailLine, ChallanBrowseRow } from "../api/challan";
import { partyApi, Party } from "../api/party";
import { itemApi, Item } from "../api/item";
import { ApiError } from "../api/client";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { SearchableAutocomplete } from "../components/SearchableAutocomplete";
import { GujaratiTextInput } from "../components/GujaratiTextInput";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { useLanguage } from "../i18n/LanguageContext";
import { colors, radius, spacing, typography, shadow } from "../theme/theme";

const todayISO = () => new Date().toISOString().slice(0, 10);

// Mirrors Challan.cs: header (Party/Date/SiteAddress/ChequeNo/Deposit) + line items (Item/Qty/Rate/Amount).
// The header is only actually saved to the DB on the FIRST line-item save (mirrors SaveDetail() calling
// SaveData() first) — matches the original's exact sequencing.
export function ChallanScreen({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const [challanId, setChallanId] = useState<number | null>(null);
  const [challanNo, setChallanNo] = useState<number | null>(null);
  const [challanDate, setChallanDate] = useState(todayISO());

  const [partyText, setPartyText] = useState("");
  const [selectedPartyId, setSelectedPartyId] = useState<number | null>(null);
  const [mobileNo, setMobileNo] = useState("");
  const [allParties, setAllParties] = useState<Party[]>([]);

  const [siteAddress, setSiteAddress] = useState("");
  const [chequeNo, setChequeNo] = useState("");
  const [deposit, setDeposit] = useState("");

  const [lines, setLines] = useState<ChallanDetailLine[]>([]);

  const [itemText, setItemText] = useState("");
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [sizeDisplay, setSizeDisplay] = useState("");
  const [qty, setQty] = useState("1");
  const [rate, setRate] = useState("");
  const [editingDetailId, setEditingDetailId] = useState<number | null>(null);
  const [allItems, setAllItems] = useState<Item[]>([]);

  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [pendingDeleteLine, setPendingDeleteLine] = useState<ChallanDetailLine | null>(null);
  const [pendingDeleteChallan, setPendingDeleteChallan] = useState(false);

  const [browseOpen, setBrowseOpen] = useState(false);
  const [browseRows, setBrowseRows] = useState<ChallanBrowseRow[]>([]);

  useEffect(() => {
    partyApi.list("").then(setAllParties);
    itemApi.list("").then(setAllItems);
    challanApi.nextNumber().then((r) => setChallanNo(r.nextChallanNo));
  }, []);

  const resetAll = useCallback(() => {
    setChallanId(null);
    setPartyText("");
    setSelectedPartyId(null);
    setMobileNo("");
    setSiteAddress("");
    setChequeNo("");
    setDeposit("");
    setLines([]);
    resetLine();
    setMessage(null);
    setChallanDate(todayISO());
    challanApi.nextNumber().then((r) => setChallanNo(r.nextChallanNo));
  }, []);

  const resetLine = () => {
    setItemText("");
    setSelectedItemId(null);
    setSizeDisplay("");
    setQty("1");
    setRate("");
    setEditingDetailId(null);
  };

  const totalAmt = lines.reduce((sum, l) => sum + Number(l.Total), 0);

  const loadChallanDetails = async (id: number) => {
    const details = await challanApi.getDetails(id);
    setLines(details);
  };

  // Mirrors GetChallan(): loads an existing chalan by number, or resets if not found.
  const handleLoadByNumber = async () => {
    if (!challanNo) return;
    try {
      const header = await challanApi.getByNumber(challanNo);
      if (!header) {
        resetAll();
        return;
      }
      setChallanId(header.ChalanID);
      setChallanDate(header.ChalanDate);
      setPartyText(header.PartyName);
      setSelectedPartyId(header.PartyID);
      setMobileNo(header.MobileNo1);
      setSiteAddress(header.SiteAddress);
      setChequeNo(header.ChequeNo);
      setDeposit(String(header.DepositeAmount ?? ""));
      await loadChallanDetails(header.ChalanID);
    } catch (err) {
      setMessage({ text: (err as Error).message, isError: true });
    }
  };

  // Mirrors SaveDetail() -> SaveData(): the header row is created on the FIRST line save, updated on later ones.
  const ensureHeaderSaved = async (): Promise<number> => {
    if (challanId != null) return challanId;
    const result = await challanApi.createHeader({
      challanNo: challanNo!,
      challanDate,
      partyId: selectedPartyId!,
      siteAddress,
      chequeNo,
      deposit: deposit || "0",
    });
    setChallanId(result.challanId);
    return result.challanId;
  };

  const handleSaveLine = async () => {
    // Mirrors ValidData() exact order.
    if (!challanNo) return setMessage({ text: "Enter Challan No.", isError: true });
    if (!selectedPartyId) return setMessage({ text: "Enter Valid Party Name", isError: true });
    if (!selectedItemId) return setMessage({ text: "Enter Valid Item Name", isError: true });
    if (!qty) return setMessage({ text: "Enter Valid Qty", isError: true });

    try {
      const id = await ensureHeaderSaved();
      if (editingDetailId == null) {
        await challanApi.addLine(id, selectedItemId, Number(qty), rate || "0");
      } else {
        await challanApi.updateLine(id, editingDetailId, selectedItemId, Number(qty), rate || "0");
      }
      await loadChallanDetails(id);
      resetLine();
      setMessage(null);
    } catch (err) {
      setMessage({ text: err instanceof ApiError ? err.message : (err as Error).message, isError: true });
    }
  };

  const handleEditLine = (line: ChallanDetailLine) => {
    setEditingDetailId(line.ChalanDetailID);
    setItemText(line.ItemName);
    setSelectedItemId(line.ItemID);
    setSizeDisplay(line.Size);
    setQty(String(line.Qty));
    setRate(String(line.Rate));
  };

  const handleDeleteLineConfirmed = async () => {
    if (!pendingDeleteLine || challanId == null) return;
    try {
      await challanApi.deleteLine(pendingDeleteLine.ChalanDetailID);
      await loadChallanDetails(challanId);
    } catch (err) {
      setMessage({ text: err instanceof ApiError ? err.message : (err as Error).message, isError: true });
    } finally {
      setPendingDeleteLine(null);
    }
  };

  const handleDeleteChallanConfirmed = async () => {
    if (challanId == null) return;
    try {
      await challanApi.deleteChallan(challanId);
      resetAll();
    } catch (err) {
      setMessage({ text: (err as Error).message, isError: true });
    } finally {
      setPendingDeleteChallan(false);
    }
  };

  const handleBrowse = async () => {
    if (!selectedPartyId) {
      setMessage({ text: "Enter Valid Party Name", isError: true });
      return;
    }
    const rows = await challanApi.getByParty(selectedPartyId);
    setBrowseRows(rows);
    setBrowseOpen(true);
  };

  const handleBrowseSelect = async (row: ChallanBrowseRow) => {
    setBrowseOpen(false);
    setChallanNo(row.ChalanNo);
    setTimeout(handleLoadByNumber, 0);
  };

  const partySuggestions = allParties.filter((p) => p.PartyName.toLowerCase().includes(partyText.toLowerCase()));
  const itemSuggestions = allItems.filter((i) => i.ItemName.toLowerCase().includes(itemText.toLowerCase()));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t("challanTitle")}</Text>
        <Pressable onPress={handleBrowse} style={styles.headerButton}>
          <Ionicons name="search-outline" size={15} color={colors.primary} />
          <Text style={styles.headerButtonText}>{t("browseF3")}</Text>
        </Pressable>
        {challanId != null ? (
          <Pressable onPress={() => setPendingDeleteChallan(true)} style={styles.headerButton}>
            <Ionicons name="trash-outline" size={15} color={colors.danger} />
            <Text style={[styles.headerButtonText, { color: colors.danger }]}>{t("deleteF8")}</Text>
          </Pressable>
        ) : null}
        <Pressable onPress={onClose}>
          <Text style={styles.close}>{t("close")}</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Card>
          <View style={styles.row2}>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("challanNo")}</Text>
              <TextInput
                style={styles.input}
                value={challanNo != null ? String(challanNo) : ""}
                onChangeText={(v) => setChallanNo(v ? Number(v) : null)}
                onSubmitEditing={handleLoadByNumber}
                keyboardType="number-pad"
                editable={challanId == null}
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("date")}</Text>
              <TextInput style={styles.input} value={challanDate} onChangeText={setChallanDate} placeholder="YYYY-MM-DD" />
            </View>
          </View>

          <Text style={styles.fieldLabel}>{t("partyName")}</Text>
          <SearchableAutocomplete
            value={partyText}
            isSelected={!!selectedPartyId}
            onChangeText={(txt) => {
              setPartyText(txt.toUpperCase());
              setSelectedPartyId(null);
              setMobileNo("");
            }}
            suggestions={partySuggestions}
            getLabel={(p) => `${p.PartyName} (${p.MobileNo1})`}
            onSelect={(p) => {
              setPartyText(p.PartyName);
              setSelectedPartyId(p.PartyID);
              setMobileNo(p.MobileNo1);
            }}
            placeholder="Search party"
          />
          {mobileNo ? <Text style={styles.mobileHint}>Mobile: {mobileNo}</Text> : null}

          <Text style={styles.fieldLabel}>{t("siteAddress")}</Text>
          <GujaratiTextInput style={styles.input} value={siteAddress} onChangeText={setSiteAddress} autoCapitalize="characters" />

          <View style={styles.row2}>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("chequeNo")}</Text>
              <TextInput style={styles.input} value={chequeNo} onChangeText={setChequeNo} />
            </View>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("deposit")}</Text>
              <TextInput style={styles.input} value={deposit} onChangeText={setDeposit} keyboardType="decimal-pad" />
            </View>
          </View>
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>{editingDetailId != null ? t("editLine") : t("addLine")}</Text>
          <Text style={styles.fieldLabel}>{t("itemName")}</Text>
          <SearchableAutocomplete
            value={itemText}
            isSelected={!!selectedItemId}
            onChangeText={(txt) => {
              setItemText(txt.toUpperCase());
              setSelectedItemId(null);
              setSizeDisplay("");
            }}
            suggestions={itemSuggestions}
            getLabel={(i) => `${i.ItemName} (${i.Size})`}
            onSelect={(i) => {
              setItemText(i.ItemName);
              setSelectedItemId(i.ItemID);
              setSizeDisplay(i.Size);
              setRate(String(i.Rate));
            }}
            placeholder="Search item"
          />
          <View style={styles.row4}>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("size")}</Text>
              <TextInput style={[styles.input, styles.readonly]} value={sizeDisplay} editable={false} />
            </View>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("qty")}</Text>
              <TextInput style={styles.input} value={qty} onChangeText={setQty} keyboardType="number-pad" />
            </View>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("rate")}</Text>
              <TextInput style={styles.input} value={rate} onChangeText={setRate} keyboardType="decimal-pad" />
            </View>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("amount")}</Text>
              <TextInput
                style={[styles.input, styles.readonly]}
                value={(Number(qty || 0) * Number(rate || 0)).toFixed(2)}
                editable={false}
              />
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
            <Button label={t("resetLine")} onPress={resetLine} variant="outline" />
            <Button label={editingDetailId != null ? t("updateLine") : t("addLine")} onPress={handleSaveLine} />
          </View>
        </Card>

        <Card style={styles.listCard}>
          <Text style={[styles.sectionTitle, { paddingHorizontal: spacing.sm }]}>{t("lines")}</Text>
          {lines.map((line) => (
            <View key={line.ChalanDetailID} style={styles.lineRow}>
              <Pressable style={styles.lineMain} onPress={() => handleEditLine(line)}>
                <Text style={styles.lineText}>
                  {line.ItemName} ({line.Size}) — Qty {line.Qty} × {line.Rate} = {line.Total}
                </Text>
                <Text style={styles.lineSubText}>
                  Returned {line.ReturnQty} · Left {line.LeftQty}
                </Text>
              </Pressable>
              <Pressable style={styles.deleteButton} onPress={() => setPendingDeleteLine(line)}>
                <Ionicons name="trash-outline" size={16} color={colors.danger} />
              </Pressable>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>{t("totalAmount")}</Text>
            <Text style={styles.totalValue}>{totalAmt.toFixed(2)}</Text>
          </View>
        </Card>
      </ScrollView>

      {browseOpen ? (
        <View style={styles.browseOverlay}>
          <Card style={styles.browseBox}>
            <Text style={styles.sectionTitle}>{t("challansFor")} {partyText}</Text>
            <FlatList
              data={browseRows}
              keyExtractor={(item) => String(item.ChalanID)}
              renderItem={({ item }) => (
                <Pressable style={styles.browseRow} onPress={() => handleBrowseSelect(item)}>
                  <Text style={styles.rowText}>
                    #{item.ChalanNo} — {item.ChalanDate} — Total {item.Total}
                  </Text>
                </Pressable>
              )}
            />
            <Button label={t("close")} onPress={() => setBrowseOpen(false)} variant="outline" style={{ marginTop: spacing.md }} />
          </Card>
        </View>
      ) : null}

      <ConfirmDialog
        visible={!!pendingDeleteLine}
        title="Challan"
        message="Do you want to delete this item?"
        onYes={handleDeleteLineConfirmed}
        onNo={() => setPendingDeleteLine(null)}
      />
      <ConfirmDialog
        visible={pendingDeleteChallan}
        title="Challan"
        message="Do you want to delete this challan?"
        onYes={handleDeleteChallanConfirmed}
        onNo={() => setPendingDeleteChallan(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  scrollContent: { padding: spacing.xl, gap: spacing.lg, paddingBottom: 40 },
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
  headerButton: { flexDirection: "row", alignItems: "center", gap: 6 },
  headerButtonText: { color: colors.primary, fontSize: 13, fontWeight: "700" },
  close: { color: colors.textSecondary, fontSize: 13, fontWeight: "600" },
  sectionTitle: { ...typography.h3, marginBottom: spacing.sm },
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
  readonly: { backgroundColor: colors.border, color: colors.textMuted },
  row2: { flexDirection: "row", gap: spacing.md },
  row4: { flexDirection: "row", gap: spacing.sm },
  col: { flex: 1 },
  mobileHint: { fontSize: 12, color: colors.textMuted, marginTop: spacing.xs },
  messageBox: { borderRadius: radius.sm, padding: spacing.sm, marginTop: spacing.md },
  errorBox: { backgroundColor: colors.dangerSurface },
  successBox: { backgroundColor: colors.successSurface },
  messageText: { fontSize: 13 },
  formButtons: { flexDirection: "row", justifyContent: "flex-end", gap: spacing.sm, marginTop: spacing.lg },
  listCard: { padding: spacing.sm },
  lineRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.background,
    borderRadius: radius.md,
    marginBottom: spacing.xs,
  },
  lineMain: { flex: 1, paddingVertical: 10, paddingHorizontal: spacing.md },
  lineText: { fontSize: 14, color: colors.textPrimary },
  lineSubText: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  deleteButton: { paddingVertical: 8, paddingHorizontal: spacing.md },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginTop: spacing.md,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalLabel: { ...typography.label },
  totalValue: { fontSize: 18, fontWeight: "700", color: colors.primaryDark },
  rowText: { fontSize: 14, color: colors.textPrimary },
  browseOverlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.overlay,
    alignItems: "center",
    justifyContent: "center",
  },
  browseBox: { width: 420, maxHeight: 420, ...shadow.raised },
  browseRow: { paddingVertical: 10, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
});
