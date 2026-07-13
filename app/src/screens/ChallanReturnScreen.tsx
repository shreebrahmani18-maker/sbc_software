import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet, ScrollView } from "react-native";
import { challanApi, ChallanDetailLine, ChallanBrowseRow } from "../api/challan";
import { challanReturnApi, ReturnHistoryRow } from "../api/challanReturn";
import { partyApi, Party } from "../api/party";
import { ApiError } from "../api/client";
import { SearchableAutocomplete } from "../components/SearchableAutocomplete";
import { useLanguage } from "../i18n/LanguageContext";

const NAVY = "#1B3A76";
const todayISO = () => new Date().toISOString().slice(0, 10);

// DB returns dates as "DD/MM/YYYY" strings — convert to ISO for date math and <input type="date">-style fields.
function ddmmyyyyToIso(s: string): string {
  const [d, m, y] = s.split("/");
  return `${y}-${m}-${d}`;
}

// Mirrors ChallanReturn.cs: pick a party -> pick their chalan -> select an outstanding line -> return some/all of it.
// Rent formula (confirmed with the business, kept exactly as the original): TotalRent = Rate * LeftQty * TotalDays + CleaningCharge,
// using the FULL pre-return outstanding qty as the multiplier, not the qty actually being returned now.
export function ChallanReturnScreen({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const [allParties, setAllParties] = useState<Party[]>([]);
  const [partyText, setPartyText] = useState("");
  const [selectedPartyId, setSelectedPartyId] = useState<number | null>(null);

  const [partyChallans, setPartyChallans] = useState<ChallanBrowseRow[]>([]);
  const [selectedChalanId, setSelectedChalanId] = useState<number | null>(null);
  const [selectedChalanNo, setSelectedChalanNo] = useState<number | null>(null);

  const [lines, setLines] = useState<ChallanDetailLine[]>([]);
  const [history, setHistory] = useState<ReturnHistoryRow[]>([]);

  const [selectedLine, setSelectedLine] = useState<ChallanDetailLine | null>(null);
  const [returnDate, setReturnDate] = useState(todayISO());
  const [returnQty, setReturnQty] = useState("");
  const [cleaningCharge, setCleaningCharge] = useState("0");

  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    partyApi.list("").then(setAllParties);
  }, []);

  const partySuggestions = partyText && !selectedPartyId
    ? allParties.filter((p) => p.PartyName.toLowerCase().includes(partyText.toLowerCase()))
    : [];

  const handleSelectParty = async (p: Party) => {
    setPartyText(p.PartyName);
    setSelectedPartyId(p.PartyID);
    setSelectedChalanId(null);
    setLines([]);
    setHistory([]);
    setSelectedLine(null);
    const rows = await challanApi.getByParty(p.PartyID);
    setPartyChallans(rows);
  };

  const handleSelectChalan = async (row: ChallanBrowseRow) => {
    setSelectedChalanId(row.ChalanID);
    setSelectedChalanNo(row.ChalanNo);
    setSelectedLine(null);
    const [details, hist] = await Promise.all([
      challanApi.getDetails(row.ChalanID),
      challanReturnApi.history(row.ChalanID),
    ]);
    setLines(details);
    setHistory(hist);
  };

  const handleSelectLine = (line: ChallanDetailLine) => {
    // Mirrors the original: LeftQty must be > 0, else "All qty(s) are returned." blocks selection.
    if (Number(line.LeftQty) <= 0) {
      setMessage({ text: "All qty(s) are returned.", isError: true });
      return;
    }
    setSelectedLine(line);
    setReturnQty("");
    setCleaningCharge("0");
    setMessage(null);
  };

  // Live preview using the exact same formula the backend uses, for immediate feedback before saving.
  const totalDaysPreview = selectedLine
    ? Math.round(
        (new Date(returnDate).getTime() - new Date(ddmmyyyyToIso(selectedLine.LastChalanDate)).getTime()) / 86400000
      ) + 1
    : 0;
  const totalRentPreview = selectedLine
    ? Number(selectedLine.Rate) * Number(selectedLine.LeftQty) * totalDaysPreview + Number(cleaningCharge || 0)
    : 0;

  const handleSaveReturn = async () => {
    if (!selectedLine) return setMessage({ text: "Enter Valid Item Name", isError: true });
    if (!returnQty) return setMessage({ text: "Enter Valid Qty", isError: true });
    if (Number(returnQty) > Number(selectedLine.LeftQty)) {
      return setMessage({ text: "Enter Valid Return Qty", isError: true });
    }

    try {
      const result = await challanReturnApi.save({
        chalanId: selectedChalanId!,
        chalanDetailId: selectedLine.ChalanDetailID,
        returnQty: Number(returnQty),
        returnDate,
        rate: Number(selectedLine.Rate),
        leftQty: Number(selectedLine.LeftQty),
        lastChalanDate: ddmmyyyyToIso(selectedLine.LastChalanDate),
        cleaningCharge: Number(cleaningCharge || 0),
      });
      setMessage({ text: result.message, isError: false });
      setSelectedLine(null);
      setReturnQty("");
      setCleaningCharge("0");
      const [details, hist] = await Promise.all([
        challanApi.getDetails(selectedChalanId!),
        challanReturnApi.history(selectedChalanId!),
      ]);
      setLines(details);
      setHistory(hist);
    } catch (err) {
      setMessage({ text: err instanceof ApiError ? err.message : (err as Error).message, isError: true });
    }
  };

  // Mirrors the original: no confirmation dialog for deleting a return record.
  const handleDeleteReturn = async (row: ReturnHistoryRow) => {
    await challanReturnApi.remove(row.ChalanReturnID);
    const [details, hist] = await Promise.all([
      challanApi.getDetails(selectedChalanId!),
      challanReturnApi.history(selectedChalanId!),
    ]);
    setLines(details);
    setHistory(hist);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t("challanReturnTitle")}</Text>
        <Pressable onPress={onClose}>
          <Text style={styles.close}>{t("close")}</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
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
            onSelect={handleSelectParty}
            placeholder="Search party"
          />

          {partyChallans.length > 0 ? (
            <>
              <Text style={styles.label}>{t("selectChallan")}</Text>
              <View style={styles.chalanChips}>
                {partyChallans.map((row) => (
                  <Pressable
                    key={row.ChalanID}
                    style={[styles.chip, selectedChalanId === row.ChalanID && styles.chipSelected]}
                    onPress={() => handleSelectChalan(row)}
                  >
                    <Text style={[styles.chipText, selectedChalanId === row.ChalanID && styles.chipTextSelected]}>
                      #{row.ChalanNo} — {row.ChalanDate}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </>
          ) : null}
        </View>

        {selectedChalanId != null ? (
          <View style={styles.form}>
            <Text style={styles.sectionTitle}>{t("outstandingItems")} — Challan #{selectedChalanNo}</Text>
            {lines.map((line) => (
              <Pressable
                key={line.ChalanDetailID}
                style={[styles.lineRow, selectedLine?.ChalanDetailID === line.ChalanDetailID && styles.lineRowSelected]}
                onPress={() => handleSelectLine(line)}
              >
                <Text style={styles.lineText}>
                  {line.ItemName} ({line.Size}) — Qty {line.Qty}, Left {line.LeftQty}, Rate {line.Rate}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {selectedLine ? (
          <View style={styles.form}>
            <Text style={styles.sectionTitle}>{t("returnPrefix")}: {selectedLine.ItemName}</Text>
            <View style={styles.row3}>
              <View style={styles.col}>
                <Text style={styles.label}>{t("remainingQty")}</Text>
                <TextInput style={[styles.input, styles.readonly]} value={String(selectedLine.LeftQty)} editable={false} />
              </View>
              <View style={styles.col}>
                <Text style={styles.label}>{t("returnQty")}</Text>
                <TextInput style={styles.input} value={returnQty} onChangeText={setReturnQty} keyboardType="number-pad" />
              </View>
              <View style={styles.col}>
                <Text style={styles.label}>{t("cleaningCharge")}</Text>
                <TextInput style={styles.input} value={cleaningCharge} onChangeText={setCleaningCharge} keyboardType="decimal-pad" />
              </View>
            </View>
            <View style={styles.row3}>
              <View style={styles.col}>
                <Text style={styles.label}>{t("lastChallanDate")}</Text>
                <TextInput style={[styles.input, styles.readonly]} value={selectedLine.LastChalanDate} editable={false} />
              </View>
              <View style={styles.col}>
                <Text style={styles.label}>{t("returnDate")}</Text>
                <TextInput style={styles.input} value={returnDate} onChangeText={setReturnDate} placeholder="YYYY-MM-DD" />
              </View>
              <View style={styles.col}>
                <Text style={styles.label}>{t("totalDays")}</Text>
                <TextInput style={[styles.input, styles.readonly]} value={String(totalDaysPreview)} editable={false} />
              </View>
            </View>
            <Text style={styles.totalRentPreview}>{t("totalRent")}: {totalRentPreview.toFixed(2)}</Text>

            {message ? (
              <Text style={[styles.message, message.isError ? styles.error : styles.success]}>{message.text}</Text>
            ) : null}

            <View style={styles.formButtons}>
              <Pressable style={styles.buttonSecondary} onPress={() => setSelectedLine(null)}>
                <Text style={styles.buttonSecondaryText}>{t("cancel")}</Text>
              </Pressable>
              <Pressable style={styles.button} onPress={handleSaveReturn}>
                <Text style={styles.buttonText}>{t("saveReturn")}</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {selectedChalanId != null && history.length > 0 ? (
          <View style={styles.form}>
            <Text style={styles.sectionTitle}>{t("returnHistory")}</Text>
            {history.map((row) => (
              <View key={row.ChalanReturnID} style={styles.lineRow}>
                <View style={styles.lineMain}>
                  <Text style={styles.lineText}>
                    {row.ItemName} — Returned {row.ReturnQty} on {row.ReturnDate} — Days {row.TotalDays} — Total{" "}
                    {row.TotalAmount}
                  </Text>
                </View>
                <Pressable style={styles.deleteButton} onPress={() => handleDeleteReturn(row)}>
                  <Text style={styles.deleteButtonText}>{t("delete")}</Text>
                </Pressable>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#e6e6e6" },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  header: { backgroundColor: NAVY, paddingVertical: 14, paddingHorizontal: 18, flexDirection: "row", alignItems: "center" },
  headerTitle: { color: "white", fontSize: 16, fontWeight: "700", flex: 1 },
  close: { color: "white", fontSize: 13, textDecorationLine: "underline" },
  form: { backgroundColor: "white", padding: 16, margin: 12, borderRadius: 6, borderWidth: 1, borderColor: "#ddd" },
  sectionTitle: { fontSize: 14, fontWeight: "700", color: NAVY, marginBottom: 8 },
  label: { fontSize: 13, color: "#555", marginTop: 8, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 4, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
  readonly: { backgroundColor: "#f2f2f2", color: "#777" },
  row3: { flexDirection: "row", gap: 10 },
  col: { flex: 1 },
  chalanChips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderWidth: 1, borderColor: NAVY, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 14 },
  chipSelected: { backgroundColor: NAVY },
  chipText: { color: NAVY, fontSize: 13 },
  chipTextSelected: { color: "white" },
  lineRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
    borderRadius: 4,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: "#eee",
  },
  lineRowSelected: { borderColor: NAVY, backgroundColor: "#eef2fa" },
  lineMain: { flex: 1 },
  lineText: { fontSize: 14, color: "#222" },
  totalRentPreview: { fontSize: 16, fontWeight: "700", color: NAVY, textAlign: "right", marginTop: 12 },
  message: { marginTop: 8, fontSize: 13 },
  error: { color: "#c0392b" },
  success: { color: "#1e8449" },
  formButtons: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 12 },
  button: { backgroundColor: NAVY, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 4 },
  buttonText: { color: "white", fontWeight: "700" },
  buttonSecondary: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 4, borderWidth: 1, borderColor: NAVY },
  buttonSecondaryText: { color: NAVY, fontWeight: "600" },
  deleteButton: { paddingVertical: 8, paddingHorizontal: 12 },
  deleteButtonText: { color: "#c0392b", fontSize: 13 },
});
