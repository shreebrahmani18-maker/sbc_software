import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView } from "react-native";
import { partyLedgerApi, LedgerRow } from "../api/partyLedger";
import { partyApi, Party } from "../api/party";
import { useSession } from "../state/session";
import { SearchableAutocomplete } from "../components/SearchableAutocomplete";
import { useLanguage } from "../i18n/LanguageContext";

const NAVY = "#1B3A76";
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

  React.useEffect(() => {
    partyApi.list("").then(setAllParties);
  }, []);

  const partySuggestions = partyText && !selectedParty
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

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t("partyLedgerTitle")}</Text>
        <Pressable onPress={onClose}>
          <Text style={styles.close}>{t("close")}</Text>
        </Pressable>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>{t("partyName")}</Text>
        <SearchableAutocomplete
          value={partyText}
          isSelected={!!selectedParty}
          onChangeText={(t) => {
            setPartyText(t.toUpperCase());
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
            <Text style={styles.label}>{t("fromDate")}</Text>
            <TextInput style={styles.input} value={fromDate} onChangeText={setFromDate} placeholder="YYYY-MM-DD" />
          </View>
          <View style={styles.col}>
            <Text style={styles.label}>{t("toDate")}</Text>
            <TextInput style={styles.input} value={toDate} onChangeText={setToDate} placeholder="YYYY-MM-DD" />
          </View>
          <View style={styles.col}>
            <Pressable style={styles.button} onPress={handleShow}>
              <Text style={styles.buttonText}>{t("show")}</Text>
            </Pressable>
          </View>
        </View>
        {message ? <Text style={styles.error}>{message.text}</Text> : null}
      </View>

      {rows ? (
        <View style={styles.reportForm}>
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

          <ScrollView horizontal>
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
                <View key={idx} style={styles.tableRow}>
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

          <Text style={styles.outstandingText}>{t("outstanding")}: {outstanding != null ? outstanding.toFixed(2) : "0.00"}</Text>
        </View>
      ) : null}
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
  row3: { flexDirection: "row", gap: 10, alignItems: "flex-end" },
  col: { flex: 1 },
  button: { backgroundColor: NAVY, paddingVertical: 10, borderRadius: 4, alignItems: "center" },
  buttonText: { color: "white", fontWeight: "700" },
  error: { color: "#c0392b", marginTop: 8, fontSize: 13 },
  reportForm: { backgroundColor: "white", padding: 16, margin: 12, borderRadius: 6, borderWidth: 1, borderColor: "#ddd" },
  reportHeaderBlock: { marginBottom: 14, alignItems: "center" },
  companyName: { fontSize: 16, fontWeight: "700", color: NAVY },
  companyLine: { fontSize: 12, color: "#555" },
  reportTitle: { fontSize: 14, fontWeight: "600", marginTop: 8 },
  reportSubtitle: { fontSize: 12, color: "#777" },
  tableHeaderRow: { flexDirection: "row", backgroundColor: NAVY, paddingVertical: 8 },
  tableRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#eee", paddingVertical: 6 },
  th: { width: 90, color: "white", fontSize: 12, fontWeight: "700", paddingHorizontal: 6 },
  td: { width: 90, fontSize: 12, color: "#222", paddingHorizontal: 6 },
  tdWide: { width: 160 },
  outstandingText: { fontSize: 16, fontWeight: "700", color: NAVY, textAlign: "right", marginTop: 12 },
});
