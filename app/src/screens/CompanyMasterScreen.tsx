import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet, ScrollView } from "react-native";
import { companyApi, Company, CompanyInput } from "../api/company";
import { ApiError } from "../api/client";
import { GujaratiTextInput } from "../components/GujaratiTextInput";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { useLanguage } from "../i18n/LanguageContext";
import { colors, radius, spacing, typography } from "../theme/theme";

const EMPTY_FORM: CompanyInput = {
  companyName: "",
  address1: "",
  address2: "",
  address3: "",
  pincode: "",
  phoneNo: "",
  mobileNo: "",
  mobileNo1: "",
  mobileNo2: "",
  gstNo: "",
  cstDate: "",
  gstDate: "",
  ownerName: "",
};

// Mirrors CompanyMaster.cs. Note the replicated original bug: both CST No. and GST No. save from the
// GST No. field's value (there is no separate "CST No." input here, matching the original's actual behavior).
// Also note: the original has no delete function for this screen — none is offered here either.
export function CompanyMasterScreen({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [form, setForm] = useState<CompanyInput>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingOriginalName, setEditingOriginalName] = useState("");
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const reload = useCallback(() => {
    companyApi.list("").then(setCompanies).catch((err) => setMessage({ text: (err as Error).message, isError: true }));
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const setField = (key: keyof CompanyInput) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setMessage(null);
  };

  const reset = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setEditingOriginalName("");
    setMessage(null);
  };

  const handleSave = async () => {
    // Mirrors ValidData() exact order.
    if (!form.companyName.trim()) return setMessage({ text: "Enter Company Name", isError: true });
    if (!form.address1.trim()) return setMessage({ text: "Enter Address 1", isError: true });
    if (!form.address2.trim()) return setMessage({ text: "Enter Address 2", isError: true });
    if (!form.address3.trim()) return setMessage({ text: "Enter Address 3", isError: true });
    if (!form.pincode.trim()) return setMessage({ text: "Enter Pincode", isError: true });
    if (form.mobileNo.trim() && form.mobileNo.trim().length < 10)
      return setMessage({ text: "Enter Valid Mobile No.", isError: true });
    if (form.gstNo.trim() && form.gstNo.trim().length < 15)
      return setMessage({ text: "Enter Valid GST No.", isError: true });

    try {
      if (editingId == null) {
        const result = await companyApi.create(form);
        setMessage({ text: result.message, isError: false });
      } else {
        const result = await companyApi.update(editingId, {
          ...form,
          editedCompanyName: editingOriginalName || form.companyName,
        });
        setMessage({ text: result.message, isError: false });
      }
      reset();
      reload();
    } catch (err) {
      setMessage({ text: err instanceof ApiError ? err.message : (err as Error).message, isError: true });
    }
  };

  const handleEdit = (c: Company) => {
    setEditingId(c.CompanyID);
    setEditingOriginalName(c.CompanyName);
    setForm({
      companyName: c.CompanyName,
      address1: c.Address1 ?? "",
      address2: c.Address2 ?? "",
      address3: c.Address3 ?? "",
      pincode: c.Pincode ?? "",
      phoneNo: c.PhoneNumber ?? "",
      mobileNo: c.MobileNumber ?? "",
      mobileNo1: c.MobileNumber1 ?? "",
      mobileNo2: c.MobileNumber2 ?? "",
      gstNo: c.GSTTinNo ?? "",
      cstDate: c.CSTTinDate ?? "",
      gstDate: c.GSTTinDate ?? "",
      ownerName: c.OwerName ?? "",
    });
    setMessage(null);
  };

  const filtered = form.companyName && editingId == null
    ? companies.filter((c) => c.CompanyName.toLowerCase().includes(form.companyName.toLowerCase()))
    : companies;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t("companyMasterTitle")}</Text>
        <Pressable onPress={onClose}>
          <Text style={styles.close}>{t("close")}</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card>
          <Text style={styles.fieldLabel}>{t("companyName")}</Text>
          <GujaratiTextInput style={styles.input} value={form.companyName} onChangeText={setField("companyName")} autoCapitalize="characters" />

          <Text style={styles.fieldLabel}>{t("address1")}</Text>
          <GujaratiTextInput style={styles.input} value={form.address1} onChangeText={setField("address1")} autoCapitalize="characters" />
          <Text style={styles.fieldLabel}>{t("address2")}</Text>
          <GujaratiTextInput style={styles.input} value={form.address2} onChangeText={setField("address2")} autoCapitalize="characters" />
          <Text style={styles.fieldLabel}>{t("address3")}</Text>
          <GujaratiTextInput style={styles.input} value={form.address3} onChangeText={setField("address3")} autoCapitalize="characters" />

          <View style={styles.row2}>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("pincode")}</Text>
              <TextInput style={styles.input} value={form.pincode} onChangeText={setField("pincode")} keyboardType="number-pad" maxLength={6} />
            </View>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("phoneNo")}</Text>
              <TextInput style={styles.input} value={form.phoneNo} onChangeText={setField("phoneNo")} />
            </View>
          </View>

          <View style={styles.row3}>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("mobileNo")}</Text>
              <TextInput style={styles.input} value={form.mobileNo} onChangeText={setField("mobileNo")} keyboardType="number-pad" />
            </View>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("mobileNo1")}</Text>
              <TextInput style={styles.input} value={form.mobileNo1} onChangeText={setField("mobileNo1")} keyboardType="number-pad" />
            </View>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>{t("mobileNo2")}</Text>
              <TextInput style={styles.input} value={form.mobileNo2} onChangeText={setField("mobileNo2")} keyboardType="number-pad" />
            </View>
          </View>

          <Text style={styles.fieldLabel}>{t("gstNo")}</Text>
          <TextInput style={styles.input} value={form.gstNo} onChangeText={setField("gstNo")} autoCapitalize="characters" />

          <Text style={styles.fieldLabel}>{t("ownerName")}</Text>
          <GujaratiTextInput style={styles.input} value={form.ownerName} onChangeText={setField("ownerName")} autoCapitalize="characters" />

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
            data={filtered}
            keyExtractor={(item) => String(item.CompanyID)}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <Pressable style={styles.row} onPress={() => handleEdit(item)}>
                <Text style={styles.rowText}>{item.CompanyName}</Text>
              </Pressable>
            )}
          />
        </Card>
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
  row2: { flexDirection: "row", gap: spacing.md },
  row3: { flexDirection: "row", gap: spacing.md },
  col: { flex: 1 },
  messageBox: { borderRadius: radius.sm, padding: spacing.sm, marginTop: spacing.md },
  errorBox: { backgroundColor: colors.dangerSurface },
  successBox: { backgroundColor: colors.successSurface },
  messageText: { fontSize: 13 },
  formButtons: { flexDirection: "row", justifyContent: "flex-end", gap: spacing.sm, marginTop: spacing.lg },
  listCard: { padding: spacing.sm },
  row: {
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.xs,
  },
  rowText: { fontSize: 14, color: colors.textPrimary },
});
