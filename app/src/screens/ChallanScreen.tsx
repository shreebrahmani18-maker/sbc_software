import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet, ScrollView } from "react-native";
import { challanApi, ChallanDetailLine, ChallanBrowseRow } from "../api/challan";
import { partyApi, Party } from "../api/party";
import { itemApi, Item } from "../api/item";
import { ApiError } from "../api/client";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { SearchableAutocomplete } from "../components/SearchableAutocomplete";
import { GujaratiTextInput } from "../components/GujaratiTextInput";
import { useLanguage } from "../i18n/LanguageContext";

const NAVY = "#1B3A76";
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

  const partySuggestions = partyText && !selectedPartyId
    ? allParties.filter((p) => p.PartyName.toLowerCase().includes(partyText.toLowerCase()))
    : [];
  const itemSuggestions = itemText && !selectedItemId
    ? allItems.filter((i) => i.ItemName.toLowerCase().includes(itemText.toLowerCase()))
    : [];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t("challanTitle")}</Text>
        <Pressable onPress={handleBrowse} style={styles.headerButton}>
          <Text style={styles.headerButtonText}>{t("browseF3")}</Text>
        </Pressable>
        {challanId != null ? (
          <Pressable onPress={() => setPendingDeleteChallan(true)} style={styles.headerButton}>
            <Text style={styles.headerButtonText}>{t("deleteF8")}</Text>
          </Pressable>
        ) : null}
        <Pressable onPress={onClose}>
          <Text style={styles.close}>{t("close")}</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.form}>
          <View style={styles.row2}>
            <View style={styles.col}>
              <Text style={styles.label}>{t("challanNo")}</Text>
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
              <Text style={styles.label}>{t("date")}</Text>
              <TextInput style={styles.input} value={challanDate} onChangeText={setChallanDate} placeholder="YYYY-MM-DD" />
            </View>
          </View>

          <Text style={styles.label}>{t("partyName")}</Text>
          <SearchableAutocomplete
            value={partyText}
            isSelected={!!selectedPartyId}
            onChangeText={(t) => {
              setPartyText(t.toUpperCase());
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

          <Text style={styles.label}>{t("siteAddress")}</Text>
          <GujaratiTextInput style={styles.input} value={siteAddress} onChangeText={setSiteAddress} autoCapitalize="characters" />

          <View style={styles.row2}>
            <View style={styles.col}>
              <Text style={styles.label}>{t("chequeNo")}</Text>
              <TextInput style={styles.input} value={chequeNo} onChangeText={setChequeNo} />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("deposit")}</Text>
              <TextInput style={styles.input} value={deposit} onChangeText={setDeposit} keyboardType="decimal-pad" />
            </View>
          </View>
        </View>

        <View style={styles.form}>
          <Text style={styles.sectionTitle}>{editingDetailId != null ? t("editLine") : t("addLine")}</Text>
          <Text style={styles.label}>{t("itemName")}</Text>
          <SearchableAutocomplete
            value={itemText}
            isSelected={!!selectedItemId}
            onChangeText={(t) => {
              setItemText(t.toUpperCase());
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
          <View style={styles.row3}>
            <View style={styles.col}>
              <Text style={styles.label}>{t("size")}</Text>
              <TextInput style={[styles.input, styles.readonly]} value={sizeDisplay} editable={false} />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("qty")}</Text>
              <TextInput style={styles.input} value={qty} onChangeText={setQty} keyboardType="number-pad" />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("rate")}</Text>
              <TextInput style={styles.input} value={rate} onChangeText={setRate} keyboardType="decimal-pad" />
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>{t("amount")}</Text>
              <TextInput
                style={[styles.input, styles.readonly]}
                value={(Number(qty || 0) * Number(rate || 0)).toFixed(2)}
                editable={false}
              />
            </View>
          </View>

          {message ? (
            <Text style={[styles.message, message.isError ? styles.error : styles.success]}>{message.text}</Text>
          ) : null}

          <View style={styles.formButtons}>
            <Pressable style={styles.buttonSecondary} onPress={resetLine}>
              <Text style={styles.buttonSecondaryText}>{t("resetLine")}</Text>
            </Pressable>
            <Pressable style={styles.button} onPress={handleSaveLine}>
              <Text style={styles.buttonText}>{editingDetailId != null ? t("updateLine") : t("addLine")}</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.form}>
          <Text style={styles.sectionTitle}>{t("lines")}</Text>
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
                <Text style={styles.deleteButtonText}>{t("delete")}</Text>
              </Pressable>
            </View>
          ))}
          <Text style={styles.totalText}>{t("totalAmount")}: {totalAmt.toFixed(2)}</Text>
        </View>
      </ScrollView>

      {browseOpen ? (
        <View style={styles.browseOverlay}>
          <View style={styles.browseBox}>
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
            <Pressable style={styles.buttonSecondary} onPress={() => setBrowseOpen(false)}>
              <Text style={styles.buttonSecondaryText}>{t("close")}</Text>
            </Pressable>
          </View>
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
  container: { flex: 1, backgroundColor: "#e6e6e6" },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  header: { backgroundColor: NAVY, paddingVertical: 14, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", gap: 14 },
  headerTitle: { color: "white", fontSize: 16, fontWeight: "700", flex: 1 },
  headerButton: { paddingHorizontal: 4 },
  headerButtonText: { color: "white", fontSize: 13, textDecorationLine: "underline" },
  close: { color: "white", fontSize: 13, textDecorationLine: "underline" },
  form: { backgroundColor: "white", padding: 16, margin: 12, borderRadius: 6, borderWidth: 1, borderColor: "#ddd" },
  sectionTitle: { fontSize: 14, fontWeight: "700", color: NAVY, marginBottom: 8 },
  label: { fontSize: 13, color: "#555", marginTop: 8, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 4, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
  readonly: { backgroundColor: "#f2f2f2", color: "#777" },
  row2: { flexDirection: "row", gap: 12 },
  row3: { flexDirection: "row", gap: 10 },
  col: { flex: 1 },
  mobileHint: { fontSize: 12, color: "#777", marginTop: 4 },
  message: { marginTop: 8, fontSize: 13 },
  error: { color: "#c0392b" },
  success: { color: "#1e8449" },
  formButtons: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 12 },
  button: { backgroundColor: NAVY, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 4 },
  buttonText: { color: "white", fontWeight: "700" },
  buttonSecondary: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 4, borderWidth: 1, borderColor: NAVY },
  buttonSecondaryText: { color: NAVY, fontWeight: "600" },
  lineRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
    borderRadius: 4,
    paddingVertical: 4,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: "#eee",
  },
  lineMain: { flex: 1, paddingVertical: 10, paddingHorizontal: 12 },
  lineText: { fontSize: 14, color: "#222" },
  lineSubText: { fontSize: 12, color: "#777", marginTop: 2 },
  deleteButton: { paddingVertical: 8, paddingHorizontal: 12 },
  deleteButtonText: { color: "#c0392b", fontSize: 13 },
  totalText: { fontSize: 15, fontWeight: "700", color: NAVY, textAlign: "right", marginTop: 8 },
  rowText: { fontSize: 14, color: "#222" },
  browseOverlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  browseBox: { backgroundColor: "white", borderRadius: 6, padding: 16, width: 420, maxHeight: 420 },
  browseRow: { paddingVertical: 10, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: "#eee" },
});
