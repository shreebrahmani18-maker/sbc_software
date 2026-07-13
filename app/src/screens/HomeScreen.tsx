import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";
import { useSession } from "../state/session";
import { useLanguage } from "../i18n/LanguageContext";
import { PlateSizeScreen } from "./PlateSizeScreen";
import { ItemMasterScreen } from "./ItemMasterScreen";
import { PartyMasterScreen } from "./PartyMasterScreen";
import { CompanyMasterScreen } from "./CompanyMasterScreen";
import { ChallanScreen } from "./ChallanScreen";
import { ChallanReturnScreen } from "./ChallanReturnScreen";
import { PartyDepositScreen } from "./PartyDepositScreen";
import { KhatavahiScreen } from "./KhatavahiScreen";
import { DeleteDataScreen } from "./DeleteDataScreen";
import { PartyLedgerScreen } from "./PartyLedgerScreen";

const NAVY = "#1B3A76";

type ActiveScreen =
  | "size"
  | "item"
  | "party"
  | "company"
  | "challan"
  | "challanReturn"
  | "partyDeposit"
  | "khatavahi"
  | "deleteData"
  | "partyLedger"
  | null;

// Mirrors BrahmaniCentringMDI's menu structure: Masters / Transactions / Reports.
// FinancialYear.cs exists in the original but has no menu entry there either — left out here too, matching parity.
const MENU: { sectionKey: string; items: { labelKey: string; key: ActiveScreen }[] }[] = [
  {
    sectionKey: "masters",
    items: [
      { labelKey: "menuParty", key: "party" },
      { labelKey: "menuSize", key: "size" },
      { labelKey: "menuItem", key: "item" },
      { labelKey: "menuCompany", key: "company" },
    ],
  },
  {
    sectionKey: "transactions",
    items: [
      { labelKey: "menuChallan", key: "challan" },
      { labelKey: "menuChallanReturn", key: "challanReturn" },
      { labelKey: "menuPartyDeposit", key: "partyDeposit" },
      { labelKey: "menuKhatavahiDescription", key: "khatavahi" },
      { labelKey: "menuDeleteData", key: "deleteData" },
    ],
  },
  { sectionKey: "reports", items: [{ labelKey: "menuPartyLedger", key: "partyLedger" }] },
];

export function HomeScreen() {
  const { company, session, logout } = useSession();
  const { t, lang, toggleLang } = useLanguage();
  const [active, setActive] = useState<ActiveScreen>(null);

  if (active === "size") return <PlateSizeScreen onClose={() => setActive(null)} />;
  if (active === "item") return <ItemMasterScreen onClose={() => setActive(null)} />;
  if (active === "party") return <PartyMasterScreen onClose={() => setActive(null)} />;
  if (active === "company") return <CompanyMasterScreen onClose={() => setActive(null)} />;
  if (active === "challan") return <ChallanScreen onClose={() => setActive(null)} />;
  if (active === "challanReturn") return <ChallanReturnScreen onClose={() => setActive(null)} />;
  if (active === "partyDeposit") return <PartyDepositScreen onClose={() => setActive(null)} />;
  if (active === "khatavahi") return <KhatavahiScreen onClose={() => setActive(null)} />;
  if (active === "deleteData") return <DeleteDataScreen onClose={() => setActive(null)} />;
  if (active === "partyLedger") return <PartyLedgerScreen onClose={() => setActive(null)} />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.companyName}>{company?.companyName}</Text>
        <Text style={styles.yearBadge}>{session?.financialYear}</Text>
        <Pressable onPress={toggleLang}>
          <Text style={styles.logout}>{lang === "en" ? "ગુજરાતી" : "English"}</Text>
        </Pressable>
        <Pressable onPress={logout}>
          <Text style={styles.logout}>{t("logout")}</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.menu}>
        {MENU.map((group) => (
          <View key={group.sectionKey} style={styles.group}>
            <Text style={styles.groupTitle}>{t(group.sectionKey)}</Text>
            {group.items.map((item) => (
              <Pressable key={item.key} style={styles.menuItem} onPress={() => setActive(item.key)}>
                <Text style={styles.menuItemText}>{t(item.labelKey)}</Text>
              </Pressable>
            ))}
          </View>
        ))}
      </ScrollView>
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
    gap: 16,
  },
  companyName: { color: "white", fontSize: 16, fontWeight: "700", flex: 1 },
  yearBadge: { color: "white", fontSize: 13, opacity: 0.85 },
  logout: { color: "white", fontSize: 13, textDecorationLine: "underline" },
  menu: { padding: 16 },
  group: { marginBottom: 20 },
  groupTitle: { fontSize: 13, color: "#555", fontWeight: "700", marginBottom: 8, textTransform: "uppercase" },
  menuItem: {
    backgroundColor: "white",
    borderRadius: 6,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  menuItemText: { fontSize: 15, color: "#222" },
});
