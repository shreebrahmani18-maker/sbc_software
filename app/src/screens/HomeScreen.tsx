import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSession } from "../state/session";
import { useLanguage } from "../i18n/LanguageContext";
import { Card } from "../components/Card";
import { colors, radius, spacing, typography, shadow } from "../theme/theme";
import { printHide } from "../utils/print";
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

type IconName = keyof typeof Ionicons.glyphMap;

// Mirrors BrahmaniCentringMDI's menu structure: Masters / Transactions / Reports.
// FinancialYear.cs exists in the original but has no menu entry there either — left out here too, matching parity.
const MENU: { sectionKey: string; items: { labelKey: string; key: ActiveScreen; icon: IconName }[] }[] = [
  {
    sectionKey: "masters",
    items: [
      { labelKey: "menuParty", key: "party", icon: "people-outline" },
      { labelKey: "menuSize", key: "size", icon: "resize-outline" },
      { labelKey: "menuItem", key: "item", icon: "cube-outline" },
      { labelKey: "menuCompany", key: "company", icon: "business-outline" },
    ],
  },
  {
    sectionKey: "transactions",
    items: [
      { labelKey: "menuChallan", key: "challan", icon: "document-text-outline" },
      { labelKey: "menuChallanReturn", key: "challanReturn", icon: "arrow-undo-outline" },
      { labelKey: "menuPartyDeposit", key: "partyDeposit", icon: "cash-outline" },
      { labelKey: "menuKhatavahiDescription", key: "khatavahi", icon: "book-outline" },
      { labelKey: "menuDeleteData", key: "deleteData", icon: "trash-outline" },
    ],
  },
  { sectionKey: "reports", items: [{ labelKey: "menuPartyLedger", key: "partyLedger", icon: "bar-chart-outline" }] },
];

const SCREENS: Record<Exclude<ActiveScreen, null>, React.ComponentType<{ onClose: () => void }>> = {
  size: PlateSizeScreen,
  item: ItemMasterScreen,
  party: PartyMasterScreen,
  company: CompanyMasterScreen,
  challan: ChallanScreen,
  challanReturn: ChallanReturnScreen,
  partyDeposit: PartyDepositScreen,
  khatavahi: KhatavahiScreen,
  deleteData: DeleteDataScreen,
  partyLedger: PartyLedgerScreen,
};

export function HomeScreen() {
  const { company, session, logout } = useSession();
  const { t, lang, toggleLang } = useLanguage();
  const [active, setActive] = useState<ActiveScreen>(null);

  const ActiveComponent = active ? SCREENS[active] : null;

  return (
    <View style={styles.shell}>
      <View style={styles.sidebar} {...printHide}>
        <View style={styles.brandRow}>
          <View style={styles.brandMark}>
            <Text style={styles.brandMarkText}>BC</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.brandName} numberOfLines={1}>
              {company?.companyName ?? "BrahmaniCentring"}
            </Text>
            <Text style={styles.brandYear}>{session?.financialYear}</Text>
          </View>
        </View>

        <ScrollView style={styles.navScroll} contentContainerStyle={styles.navScrollContent}>
          <Pressable
            style={[styles.navItem, active === null && styles.navItemActive]}
            onPress={() => setActive(null)}
          >
            <Ionicons name="grid-outline" size={18} color={active === null ? colors.primary : colors.textSecondary} />
            <Text style={[styles.navItemText, active === null && styles.navItemTextActive]}>{t("dashboard")}</Text>
          </Pressable>

          {MENU.map((group) => (
            <View key={group.sectionKey} style={styles.navGroup}>
              <Text style={styles.navGroupTitle}>{t(group.sectionKey)}</Text>
              {group.items.map((item) => {
                const isActive = active === item.key;
                return (
                  <Pressable
                    key={item.key}
                    style={[styles.navItem, isActive && styles.navItemActive]}
                    onPress={() => setActive(item.key)}
                  >
                    <Ionicons name={item.icon} size={18} color={isActive ? colors.primary : colors.textSecondary} />
                    <Text style={[styles.navItemText, isActive && styles.navItemTextActive]}>{t(item.labelKey)}</Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </ScrollView>

        <View style={styles.sidebarFooter}>
          <Pressable style={styles.footerButton} onPress={toggleLang}>
            <Ionicons name="language-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.footerButtonText}>{lang === "en" ? "ગુજરાતી" : "English"}</Text>
          </Pressable>
          <Pressable style={styles.footerButton} onPress={logout}>
            <Ionicons name="log-out-outline" size={16} color={colors.danger} />
            <Text style={[styles.footerButtonText, { color: colors.danger }]}>{t("logout")}</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.content}>
        {ActiveComponent ? (
          <ActiveComponent onClose={() => setActive(null)} />
        ) : (
          <ScrollView contentContainerStyle={styles.dashboard}>
            <Text style={typography.h1}>{t("dashboard")}</Text>
            <Text style={[typography.body, { color: colors.textSecondary, marginTop: 4, marginBottom: spacing.xl }]}>
              {company?.companyName} — {session?.financialYear}
            </Text>

            {MENU.map((group) => (
              <View key={group.sectionKey} style={styles.dashGroup}>
                <Text style={styles.dashGroupTitle}>{t(group.sectionKey)}</Text>
                <View style={styles.dashGrid}>
                  {group.items.map((item) => (
                    <Pressable key={item.key} onPress={() => setActive(item.key)} style={styles.dashCardWrap}>
                      <Card style={styles.dashCard}>
                        <View style={styles.dashCardIcon}>
                          <Ionicons name={item.icon} size={22} color={colors.primary} />
                        </View>
                        <Text style={styles.dashCardText}>{t(item.labelKey)}</Text>
                        <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                      </Card>
                    </Pressable>
                  ))}
                </View>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    </View>
  );
}

const SIDEBAR_WIDTH = 260;

const styles = StyleSheet.create({
  shell: { flex: 1, flexDirection: "row", backgroundColor: colors.background },
  sidebar: {
    width: SIDEBAR_WIDTH,
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    paddingTop: spacing.lg,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  brandMark: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  brandMarkText: { color: colors.white, fontSize: 13, fontWeight: "700" },
  brandName: { fontSize: 14, fontWeight: "700", color: colors.textPrimary },
  brandYear: { fontSize: 11, color: colors.textMuted, marginTop: 1 },
  navScroll: { flex: 1 },
  navScrollContent: { padding: spacing.md },
  navGroup: { marginTop: spacing.lg },
  navGroupTitle: { ...typography.label, paddingHorizontal: spacing.sm, marginBottom: spacing.xs },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    marginBottom: 2,
  },
  navItemActive: { backgroundColor: colors.primarySurface },
  navItemText: { fontSize: 14, color: colors.textSecondary },
  navItemTextActive: { color: colors.primary, fontWeight: "700" },
  sidebarFooter: {
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 2,
  },
  footerButton: { flexDirection: "row", alignItems: "center", gap: spacing.sm, paddingVertical: 10, paddingHorizontal: spacing.sm },
  footerButtonText: { fontSize: 13, color: colors.textSecondary, fontWeight: "600" },
  content: { flex: 1 },
  dashboard: { padding: spacing.xxl },
  dashGroup: { marginBottom: spacing.xl },
  dashGroupTitle: { ...typography.h3, marginBottom: spacing.md },
  dashGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  dashCardWrap: { width: 220 },
  dashCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
  },
  dashCardIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primarySurface,
    alignItems: "center",
    justifyContent: "center",
  },
  dashCardText: { flex: 1, ...typography.bodyMedium },
});
