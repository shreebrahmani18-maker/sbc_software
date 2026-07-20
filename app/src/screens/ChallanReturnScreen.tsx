import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { challanApi, ChallanDetailLine, ChallanBrowseRow } from "../api/challan";
import { challanReturnApi, ReturnHistoryRow } from "../api/challanReturn";
import { partyApi, Party } from "../api/party";
import { ApiError } from "../api/client";
import { SearchableAutocomplete } from "../components/SearchableAutocomplete";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { useLanguage } from "../i18n/LanguageContext";
import { colors, radius, spacing, typography } from "../theme/theme";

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

  const partySuggestions = allParties.filter((p) => p.PartyName.toLowerCase().includes(partyText.toLowerCase()));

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
            onSelect={handleSelectParty}
            placeholder="Search party"
          />

          {partyChallans.length > 0 ? (
            <>
              <Text style={styles.fieldLabel}>{t("selectChallan")}</Text>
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
        </Card>

        {selectedChalanId != null ? (
          <Card>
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
          </Card>
        ) : null}

        {selectedLine ? (
          <Card>
            <Text style={styles.sectionTitle}>{t("returnPrefix")}: {selectedLine.ItemName}</Text>
            <View style={styles.row3}>
              <View style={styles.col}>
                <Text style={styles.fieldLabel}>{t("remainingQty")}</Text>
                <TextInput style={[styles.input, styles.readonly]} value={String(selectedLine.LeftQty)} editable={false} />
              </View>
              <View style={styles.col}>
                <Text style={styles.fieldLabel}>{t("returnQty")}</Text>
                <TextInput style={styles.input} value={returnQty} onChangeText={setReturnQty} keyboardType="number-pad" />
              </View>
              <View style={styles.col}>
                <Text style={styles.fieldLabel}>{t("cleaningCharge")}</Text>
                <TextInput style={styles.input} value={cleaningCharge} onChangeText={setCleaningCharge} keyboardType="decimal-pad" />
              </View>
            </View>
            <View style={styles.row3}>
              <View style={styles.col}>
                <Text style={styles.fieldLabel}>{t("lastChallanDate")}</Text>
                <TextInput style={[styles.input, styles.readonly]} value={selectedLine.LastChalanDate} editable={false} />
              </View>
              <View style={styles.col}>
                <Text style={styles.fieldLabel}>{t("returnDate")}</Text>
                <TextInput style={styles.input} value={returnDate} onChangeText={setReturnDate} placeholder="YYYY-MM-DD" />
              </View>
              <View style={styles.col}>
                <Text style={styles.fieldLabel}>{t("totalDays")}</Text>
                <TextInput style={[styles.input, styles.readonly]} value={String(totalDaysPreview)} editable={false} />
              </View>
            </View>

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>{t("totalRent")}</Text>
              <Text style={styles.totalValue}>{totalRentPreview.toFixed(2)}</Text>
            </View>

            {message ? (
              <View style={[styles.messageBox, message.isError ? styles.errorBox : styles.successBox]}>
                <Text style={[styles.messageText, { color: message.isError ? colors.danger : colors.success }]}>
                  {message.text}
                </Text>
              </View>
            ) : null}

            <View style={styles.formButtons}>
              <Button label={t("cancel")} onPress={() => setSelectedLine(null)} variant="outline" />
              <Button label={t("saveReturn")} onPress={handleSaveReturn} />
            </View>
          </Card>
        ) : null}

        {selectedChalanId != null && history.length > 0 ? (
          <Card style={styles.listCard}>
            <Text style={[styles.sectionTitle, { paddingHorizontal: spacing.sm }]}>{t("returnHistory")}</Text>
            {history.map((row) => (
              <View key={row.ChalanReturnID} style={styles.lineRow}>
                <View style={styles.lineMain}>
                  <Text style={styles.lineText}>
                    {row.ItemName} — Returned {row.ReturnQty} on {row.ReturnDate} — Days {row.TotalDays} — Total{" "}
                    {row.TotalAmount}
                  </Text>
                </View>
                <Pressable style={styles.deleteButton} onPress={() => handleDeleteReturn(row)}>
                  <Ionicons name="trash-outline" size={16} color={colors.danger} />
                </Pressable>
              </View>
            ))}
          </Card>
        ) : null}
      </ScrollView>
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
  row3: { flexDirection: "row", gap: spacing.sm },
  col: { flex: 1 },
  chalanChips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: { borderWidth: 1, borderColor: colors.borderStrong, borderRadius: radius.full, paddingVertical: 6, paddingHorizontal: spacing.md },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textPrimary, fontSize: 13 },
  chipTextSelected: { color: colors.secondary, fontWeight: "700" },
  lineRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  lineRowSelected: { borderColor: colors.primary, backgroundColor: colors.primarySurface },
  lineMain: { flex: 1 },
  lineText: { fontSize: 14, color: colors.textPrimary },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalLabel: { ...typography.label },
  totalValue: { fontSize: 18, fontWeight: "700", color: colors.primaryDark },
  messageBox: { borderRadius: radius.sm, padding: spacing.sm, marginTop: spacing.md },
  errorBox: { backgroundColor: colors.dangerSurface },
  successBox: { backgroundColor: colors.successSurface },
  messageText: { fontSize: 13 },
  formButtons: { flexDirection: "row", justifyContent: "flex-end", gap: spacing.sm, marginTop: spacing.lg },
  listCard: { padding: spacing.sm },
  deleteButton: { paddingVertical: 8, paddingHorizontal: spacing.md },
});
