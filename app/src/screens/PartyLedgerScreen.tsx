import React, { useRef, useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { partyLedgerApi, LedgerRow } from "../api/partyLedger";
import { partyApi, Party } from "../api/party";
import { useSession } from "../state/session";
import { SearchableAutocomplete } from "../components/SearchableAutocomplete";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { useLanguage } from "../i18n/LanguageContext";
import { colors, radius, spacing, typography } from "../theme/theme";
import { printHide, printArea, triggerPrint } from "../utils/print";
import { exportElementToPdf } from "../utils/exportPdf";

const todayISO = () => new Date().toISOString().slice(0, 10);

function ddmmyyyyDashToIso(s: string): string {
  const [d, m, y] = s.split("-");
  return `${y}-${m}-${d}`;
}

// Mirrors PartyLedger.cs: pick a party, a date range (From Date auto-prefilled from their chalan history),
// and show a combined running ledger (Challan-outs, returns, deposits, cleaning charges) with an Outstanding
// running balance — reproduced here as a plain table instead of the original's RDLC report engine.
export function PartyLedgerScreen({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const { company, session } = useSession();
  const [allParties, setAllParties] = useState<Party[]>([]);
  const [partyText, setPartyText] = useState("");
  const [selectedParty, setSelectedParty] = useState<Party | null>(null);
  const [fromDate, setFromDate] = useState(todayISO());
  const [toDate, setToDate] = useState(todayISO());
  const [rows, setRows] = useState<LedgerRow[] | null>(null);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const reportRef = useRef<View>(null);

  React.useEffect(() => {
    partyApi.list("").then(setAllParties);
  }, []);

  const partySuggestions = !selectedParty
    ? allParties.filter((p) => p.PartyName.toLowerCase().includes(partyText.toLowerCase()))
    : [];

  const handleSelectParty = async (p: Party) => {
    setPartyText(p.PartyName);
    setSelectedParty(p);
    setRows(null);
    const defaultDate = await partyLedgerApi.defaultFromDate(p.PartyID);
    if (defaultDate?.ChallanDate) {
      setFromDate(ddmmyyyyDashToIso(defaultDate.ChallanDate));
    }
  };

  const handleShow = async () => {
    // Mirrors btnShow_Click(): party must be selected.
    if (!selectedParty) {
      setMessage({ text: "Enter Valid Party Name", isError: true });
      return;
    }
    const result = await partyLedgerApi.getLedger(selectedParty.PartyID, fromDate, toDate);
    if (result.length === 0) {
      setMessage({ text: "No Data Found.", isError: true });
      setRows(null);
      return;
    }
    setMessage(null);
    setRows(result);
  };

  // The bottom-line balance is the sum of every row's Amount (deposits/cleaning-charge/khatavahi
  // included) -- NOT the Outstanding of whichever row happens to be last on screen. The table is
  // displayed grouped by item name, but the running "Outstanding" column is computed in a different
  // (transaction) order, so the last displayed row's Outstanding is only a partial snapshot and was
  // silently omitting later-in-sequence deposits/cleaning-charge amounts from the total shown here.
  const outstanding = rows && rows.length > 0 ? rows.reduce((sum, r) => sum + Number(r.Amount || 0), 0) : null;

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      const el = reportRef.current as unknown as HTMLElement | null;
      const filename = `${selectedParty?.PartyName ?? "party"}-ledger-${fromDate}-to-${toDate}`;
      await exportElementToPdf(el, filename);
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header} {...printHide}>
        <Text style={styles.headerTitle}>{t("partyLedgerTitle")}</Text>
        {rows ? (
          <>
            <Pressable style={styles.printButton} onPress={triggerPrint}>
              <Ionicons name="print-outline" size={16} color={colors.primary} />
              <Text style={styles.printButtonText}>{t("print")}</Text>
            </Pressable>
            <Pressable style={styles.printButton} onPress={handleDownloadPdf} disabled={downloadingPdf}>
              {downloadingPdf ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Ionicons name="download-outline" size={16} color={colors.primary} />
              )}
              <Text style={styles.printButtonText}>{t("downloadPdf")}</Text>
            </Pressable>
          </>
        ) : null}
        <Pressable onPress={onClose}>
          <Text style={styles.close}>{t("close")}</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card style={styles.filterCard} {...printHide}>
          <Text style={styles.fieldLabel}>{t("partyName")}</Text>
          <SearchableAutocomplete
            value={partyText}
            isSelected={!!selectedParty}
            onChangeText={(txt) => {
              setPartyText(txt.toUpperCase());
              setSelectedParty(null);
              setRows(null);
            }}
            suggestions={partySuggestions}
            getLabel={(p) => `${p.PartyName} (${p.MobileNo1})`}
            onSelect={handleSelectParty}
            placeholder="Search party"
          />
          <View style={styles.row3}>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("fromDate")}</Text>
              <TextInput style={styles.input} value={fromDate} onChangeText={setFromDate} placeholder="YYYY-MM-DD" />
            </View>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("toDate")}</Text>
              <TextInput style={styles.input} value={toDate} onChangeText={setToDate} placeholder="YYYY-MM-DD" />
            </View>
            <View style={styles.colButton}>
              <Button label={t("show")} onPress={handleShow} />
            </View>
          </View>
          {message ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{message.text}</Text>
            </View>
          ) : null}
        </Card>

        {rows ? (
          <Card ref={reportRef} style={styles.reportCard}>
            <View style={styles.reportHeaderBlock}>
              <Text style={styles.companyName}>{company?.companyName}</Text>
              <Text style={styles.companyLine}>
                {[company?.address1, company?.address2, company?.address3].filter(Boolean).join(" ")}
              </Text>
              <Text style={styles.companyLine}>
                {[company?.mobileNumber1, company?.mobileNumber2].filter(Boolean).join(", ")}
              </Text>
              <Text style={styles.reportTitle}>
                {selectedParty?.PartyName} — Mobile: {selectedParty?.MobileNo1}
              </Text>
              <Text style={styles.reportSubtitle}>
                {fromDate} to {toDate}
              </Text>
            </View>

            <ScrollView horizontal {...printArea}>
              <View>
                <View style={styles.tableHeaderRow}>
                  {[t("colNo"), t("date"), t("colItem"), t("colDescription"), t("qty"), t("colBakiQty"), t("colDays"), t("rate"), t("amount"), t("outstanding")].map(
                    (h) => (
                      <Text key={h} style={styles.th}>
                        {h}
                      </Text>
                    )
                  )}
                </View>
                {rows.map((row, idx) => (
                  <View key={idx} style={[styles.tableRow, idx % 2 === 1 && styles.tableRowAlt]}>
                    <Text style={styles.td}>{row.SerialNo}</Text>
                    <Text style={styles.td}>{row.ReturnDate}</Text>
                    <Text style={[styles.td, styles.tdWide]}>{row.ItemName}</Text>
                    <Text style={[styles.td, styles.tdWide]}>{row.Description}</Text>
                    <Text style={styles.td}>{row.Qty ?? ""}</Text>
                    <Text style={styles.td}>{row.BakiQty}</Text>
                    <Text style={styles.td}>{row.BakiDays}</Text>
                    <Text style={styles.td}>{row.Rate}</Text>
                    <Text style={styles.td}>{row.Amount ?? ""}</Text>
                    <Text style={styles.td}>{row.Outstanding ?? ""}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>

            <View style={styles.outstandingRow}>
              <Text style={styles.outstandingLabel}>{t("outstanding")}</Text>
              <Text style={styles.outstandingValue}>{outstanding != null ? outstanding.toFixed(2) : "0.00"}</Text>
            </View>
          </Card>
        ) : null}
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
  printButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingVertical: 8,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  printButtonText: { color: colors.primary, fontSize: 13, fontWeight: "700" },
  close: { color: colors.textSecondary, fontSize: 13, fontWeight: "600" },
  scrollContent: { padding: spacing.xl, gap: spacing.lg },
  filterCard: {},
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
  row3: { flexDirection: "row", gap: spacing.md, alignItems: "flex-end", marginTop: spacing.sm },
  col: { flex: 1 },
  colButton: { minWidth: 120 },
  errorBox: { backgroundColor: colors.dangerSurface, borderRadius: radius.sm, padding: spacing.sm, marginTop: spacing.md },
  errorText: { color: colors.danger, fontSize: 13 },
  reportCard: { marginTop: 0 },
  reportHeaderBlock: { marginBottom: spacing.lg, alignItems: "center" },
  companyName: { ...typography.h3, color: colors.primary },
  companyLine: { ...typography.small },
  reportTitle: { ...typography.bodyMedium, marginTop: spacing.sm },
  reportSubtitle: { ...typography.small },
  tableHeaderRow: { flexDirection: "row", backgroundColor: colors.secondary, paddingVertical: 10, borderRadius: radius.sm },
  tableRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: colors.border, paddingVertical: 8 },
  tableRowAlt: { backgroundColor: colors.background },
  th: { width: 90, color: colors.onSecondary, fontSize: 12, fontWeight: "700", paddingHorizontal: spacing.sm },
  td: { width: 90, fontSize: 12, color: colors.textPrimary, paddingHorizontal: spacing.sm },
  tdWide: { width: 160 },
  outstandingRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "baseline",
    gap: spacing.sm,
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  outstandingLabel: { ...typography.label },
  outstandingValue: { fontSize: 20, fontWeight: "700", color: colors.primary },
});
