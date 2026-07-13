import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from "react-native";
import { companyApi, Company, CompanyInput } from "../api/company";
import { ApiError } from "../api/client";
import { GujaratiTextInput } from "../components/GujaratiTextInput";
import { useLanguage } from "../i18n/LanguageContext";

const NAVY = "#1B3A76";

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

      <View style={styles.form}>
        <Text style={styles.label}>{t("companyName")}</Text>
        <GujaratiTextInput style={styles.input} value={form.companyName} onChangeText={setField("companyName")} autoCapitalize="characters" />

        <Text style={styles.label}>{t("address1")}</Text>
        <GujaratiTextInput style={styles.input} value={form.address1} onChangeText={setField("address1")} autoCapitalize="characters" />
        <Text style={styles.label}>{t("address2")}</Text>
        <GujaratiTextInput style={styles.input} value={form.address2} onChangeText={setField("address2")} autoCapitalize="characters" />
        <Text style={styles.label}>{t("address3")}</Text>
        <GujaratiTextInput style={styles.input} value={form.address3} onChangeText={setField("address3")} autoCapitalize="characters" />

        <View style={styles.row2}>
          <View style={styles.col}>
            <Text style={styles.label}>{t("pincode")}</Text>
            <TextInput style={styles.input} value={form.pincode} onChangeText={setField("pincode")} keyboardType="number-pad" maxLength={6} />
          </View>
          <View style={styles.col}>
            <Text style={styles.label}>{t("phoneNo")}</Text>
            <TextInput style={styles.input} value={form.phoneNo} onChangeText={setField("phoneNo")} />
          </View>
        </View>

        <View style={styles.row2}>
          <View style={styles.col}>
            <Text style={styles.label}>{t("mobileNo")}</Text>
            <TextInput style={styles.input} value={form.mobileNo} onChangeText={setField("mobileNo")} keyboardType="number-pad" />
          </View>
          <View style={styles.col}>
            <Text style={styles.label}>{t("mobileNo1")}</Text>
            <TextInput style={styles.input} value={form.mobileNo1} onChangeText={setField("mobileNo1")} keyboardType="number-pad" />
          </View>
          <View style={styles.col}>
            <Text style={styles.label}>{t("mobileNo2")}</Text>
            <TextInput style={styles.input} value={form.mobileNo2} onChangeText={setField("mobileNo2")} keyboardType="number-pad" />
          </View>
        </View>

        <Text style={styles.label}>{t("gstNo")}</Text>
        <TextInput style={styles.input} value={form.gstNo} onChangeText={setField("gstNo")} autoCapitalize="characters" />

        <Text style={styles.label}>{t("ownerName")}</Text>
        <GujaratiTextInput style={styles.input} value={form.ownerName} onChangeText={setField("ownerName")} autoCapitalize="characters" />

        {message ? (
          <Text style={[styles.message, message.isError ? styles.error : styles.success]}>{message.text}</Text>
        ) : null}

        <View style={styles.formButtons}>
          <Pressable style={styles.buttonSecondary} onPress={reset}>
            <Text style={styles.buttonSecondaryText}>{t("reset")}</Text>
          </Pressable>
          <Pressable style={styles.button} onPress={handleSave}>
            <Text style={styles.buttonText}>{t("save")}</Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.CompanyID)}
        style={styles.list}
        renderItem={({ item }) => (
          <Pressable style={styles.row} onPress={() => handleEdit(item)}>
            <Text style={styles.rowText}>{item.CompanyName}</Text>
          </Pressable>
        )}
      />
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
  row2: { flexDirection: "row", gap: 12 },
  col: { flex: 1 },
  message: { marginTop: 8, fontSize: 13 },
  error: { color: "#c0392b" },
  success: { color: "#1e8449" },
  formButtons: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 12 },
  button: { backgroundColor: NAVY, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 4 },
  buttonText: { color: "white", fontWeight: "700" },
  buttonSecondary: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 4, borderWidth: 1, borderColor: NAVY },
  buttonSecondaryText: { color: NAVY, fontWeight: "600" },
  list: { flex: 1, marginHorizontal: 12, marginBottom: 12 },
  row: {
    backgroundColor: "white",
    borderRadius: 4,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: "#eee",
  },
  rowText: { fontSize: 14, color: "#222" },
});
