// Gujarati text below is copied EXACTLY from the decompiled desktop app's label controls — not re-translated.
// English text is a new addition for this web port (the original app had no English UI at all for labels).
// NOTE: validation/error messages (e.g. "Enter Party Name") are intentionally NOT in this dictionary —
// the original app only ever showed those in English, with no Gujarati variant, so we keep them English-only
// everywhere rather than inventing a Gujarati message that never existed.

export type LangKey = "en" | "gu";

export const translations: Record<string, Record<LangKey, string>> = {
  // ---- Common (shared across many screens) ----
  close: { en: "Close", gu: "બંધ કરો" },
  save: { en: "Save", gu: "સાચવો" },
  reset: { en: "Reset", gu: "રીસેટ કરો" },
  update: { en: "Update", gu: "અપડેટ કરો" },
  cancel: { en: "Cancel", gu: "કેન્સલ કરો" },
  delete: { en: "Delete", gu: "ડિલીટ કરો" },
  show: { en: "Show", gu: "જોવો" },
  logout: { en: "Logout", gu: "લોગ આઉટ" },
  partyName: { en: "Party Name", gu: "પાર્ટીનું નામ" },
  itemName: { en: "Item Name", gu: "આઇટમનું નામ" },
  size: { en: "Size", gu: "સાઇઝ" },
  rate: { en: "Rate", gu: "ભાવ" },
  qty: { en: "Qty", gu: "નંગ" },
  amount: { en: "Amount", gu: "રકમ" },
  total: { en: "Total", gu: "કુલ" },
  totalAmount: { en: "Total Amount", gu: "કુલ રકમ" },
  date: { en: "Date", gu: "તારીખ" },
  mobileNo: { en: "Mobile No.", gu: "મોબાઈલ નં" },
  mobileNo1: { en: "Mobile No. 1", gu: "મોબાઈલ નં ૧" },
  mobileNo2: { en: "Mobile No. 2", gu: "મોબાઈલ નં ૨" },
  address: { en: "Address", gu: "એડ્રેસ" },
  language: { en: "ગુજરાતી", gu: "English" }, // toggle button always shows the OTHER language's name

  // ---- Login ----
  loginTitle: { en: "Login", gu: "લોગિન" },
  password: { en: "Password", gu: "પાસવર્ડ" },
  selectFinancialYear: { en: "Select Financial Year", gu: "નાણાંકીય વર્ષ પસંદ કરો" },
  loginButton: { en: "Login", gu: "લોગિન કરો" },

  // ---- Home / main menu ----
  dashboard: { en: "Dashboard", gu: "ડેશબોર્ડ" },
  masters: { en: "Masters", gu: "માસ્ટર" },
  transactions: { en: "Transactions", gu: "ટ્રાન્ઝેક્શન" },
  reports: { en: "Reports", gu: "રિપોર્ટ" },
  menuParty: { en: "Party", gu: "પાર્ટી" },
  menuSize: { en: "Size", gu: "સાઇઝ" },
  menuItem: { en: "Item", gu: "આઇટમ" },
  menuCompany: { en: "Company", gu: "કંપની" },
  menuChallan: { en: "Challan", gu: "ચલણ" },
  menuChallanReturn: { en: "Challan Return", gu: "ચલણ રિટર્ન" },
  menuPartyDeposit: { en: "Party Deposit", gu: "પાર્ટી ડિપોઝિટ" },
  menuKhatavahiDescription: { en: "Khatavahi Description", gu: "ખાતાવહી વર્ણન" },
  menuDeleteData: { en: "Delete Data", gu: "ડિલીટ ડેટા" },
  menuPartyLedger: { en: "Party Ledger", gu: "પાર્ટી લેજર" },
  comingSoon: { en: "Coming soon", gu: "ટૂંક સમયમાં" },

  // ---- Plate Size Master ----
  plateSizeTitle: { en: "Plate Size", gu: "પ્લેટ સાઇઝ" },
  newSize: { en: "New Size", gu: "નવી સાઇઝ" },
  editingSize: { en: "Editing Size", gu: "સાઇઝ સંપાદિત કરો" },

  // ---- Item Master ----
  itemMasterTitle: { en: "Item Master", gu: "આઇટમ માસ્ટર" },
  stock: { en: "Stock", gu: "સ્ટોક" },
  typeOrSelectSize: { en: "Type or select a size", gu: "સાઇઝ લખો અથવા પસંદ કરો" },
  addSize: { en: "Add Size", gu: "સાઇઝ ઉમેરો" },
  createNewSizePrefix: { en: "+ Create new size", gu: "+ નવી સાઇઝ બનાવો" },

  // ---- Party Master ----
  partyMasterTitle: { en: "Party Master", gu: "પાર્ટી માસ્ટર" },
  identityName: { en: "Identity Name", gu: "ઓળખ નામ" },
  identityNo: { en: "Identity No.", gu: "ઓળખ નં." },
  idProofType: { en: "ID Proof Type", gu: "આઈ.ડી પ્રૂફ પ્રકાર" },
  idProofNo: { en: "ID Proof No.", gu: "આઈ.ડી પ્રૂફ નં." },

  // ---- Company Master ----
  companyMasterTitle: { en: "Company Master", gu: "કંપની માસ્ટર" },
  companyName: { en: "Company Name", gu: "કપનીનું નામ" }, // sic: exact original spelling (missing anusvara), kept for fidelity
  address1: { en: "Address 1", gu: "એડ્રેસ ૧" },
  address2: { en: "Address 2", gu: "એડ્રેસ ૨" },
  address3: { en: "Address 3", gu: "એડ્રેસ ૩" },
  pincode: { en: "Pincode", gu: "પિનકોડ" },
  phoneNo: { en: "Phone No.", gu: "ફોન નં" },
  gstNo: { en: "GST No.", gu: "જી.એસ.ટી. નં" },
  ownerName: { en: "Owner Name", gu: "ઓનરનું નામ" },

  // ---- Challan ----
  challanTitle: { en: "Challan", gu: "ચલણ" },
  challanNo: { en: "Challan No.", gu: "ચલણ નં." },
  challanDate: { en: "Challan Date", gu: "ચલણ તારીખ" },
  siteAddress: { en: "Site Address", gu: "સાઇટ સરનામું" },
  chequeNo: { en: "Cheque No.", gu: "ચેક નંબર" },
  deposit: { en: "Deposit", gu: "જમા" },
  browseF3: { en: "Browse (F3)", gu: "જોવો (F3)" },
  deleteF8: { en: "Delete (F8)", gu: "ડિલીટ (F8)" },
  addLine: { en: "Add Line", gu: "લાઈન ઉમેરો" },
  updateLine: { en: "Update Line", gu: "લાઈન અપડેટ કરો" },
  resetLine: { en: "Reset Line", gu: "લાઈન રીસેટ કરો" },
  lines: { en: "Lines", gu: "લાઈન" },
  editLine: { en: "Edit Line", gu: "લાઈન સંપાદિત કરો" },
  challansFor: { en: "Challans for", gu: "ના ચલણ" },

  // ---- Challan Return ----
  challanReturnTitle: { en: "Challan Return", gu: "ચલણ રિટર્ન" },
  remainingQty: { en: "Remaining Qty", gu: "બાકી નંગ" },
  returnQty: { en: "Return Qty", gu: "પાછા આપેલ નંગ" },
  returnDate: { en: "Return Date", gu: "રિટર્ન તારીખ" },
  lastChallanDate: { en: "Last Challan Date", gu: "છેલ્લા ચલણની તારીખ" },
  totalDays: { en: "Total Days", gu: "ટોટલ દિવસ" },
  cleaningCharge: { en: "Cleaning Charge", gu: "સફાઇ ખર્ચ" },
  totalRent: { en: "Total Rent", gu: "કુલ ભાડું" },
  outstandingItems: { en: "Outstanding Items", gu: "બાકી નંગ ની વિગત" },
  returnHistory: { en: "Return History", gu: "રિટર્ન ઇતિહાસ" },
  saveReturn: { en: "Save Return", gu: "રિટર્ન સાચવો" },
  selectChallan: { en: "Select Challan", gu: "ચલણ પસંદ કરો" },
  returnPrefix: { en: "Return", gu: "રિટર્ન" },

  // ---- Party Deposit ----
  partyDepositTitle: { en: "Party Deposit", gu: "પાર્ટી ડિપોઝિટ" },
  depositDate: { en: "Deposit Date", gu: "જમા તારીખ" },
  fromChallan: { en: "From Challan", gu: "ચલણ માંથી" },
  standaloneDeposit: { en: "Standalone deposit", gu: "સીધી ડિપોઝિટ" },

  // ---- Khatavahi Description ----
  khatavahiTitle: { en: "Khatavahi Description", gu: "ખાતાવહી વર્ણન" },
  description: { en: "Description", gu: "વર્ણન" },

  // ---- Delete Data ----
  deleteDataTitle: { en: "Delete Data", gu: "ડિલીટ પાર્ટી ડેટા" },
  deleteAllDataForParty: { en: "Delete All Data For This Party", gu: "આ પાર્ટીનો બધો ડેટા ડિલીટ કરો" },
  deleteWarning: {
    en: "This permanently deletes ALL history (Challans, Returns, Deposits, Ledger notes) for the selected party, across every financial year. This cannot be undone.",
    gu: "આ પસંદ કરેલ પાર્ટીનો બધો ઇતિહાસ (ચલણ, રિટર્ન, ડિપોઝિટ, ખાતાવહી નોંધ) બધા નાણાંકીય વર્ષોમાં કાયમ માટે ડિલીટ કરે છે. આ પાછું લાવી શકાશે નહીં.",
  },

  // ---- Party Ledger ----
  partyLedgerTitle: { en: "Party Ledger", gu: "પાર્ટી લેજર" },
  print: { en: "Print", gu: "પ્રિન્ટ" },
  downloadPdf: { en: "Download PDF", gu: "PDF ડાઉનલોડ કરો" },
  fromDate: { en: "From Date", gu: "તારીખ થી" },
  toDate: { en: "To Date", gu: "તારીખ સુધી" },
  outstanding: { en: "Outstanding", gu: "બાકી રકમ" },
  colNo: { en: "No", gu: "નં" },
  colItem: { en: "Item", gu: "આઇટમ" },
  colDescription: { en: "Description", gu: "વિગત" },
  colBakiQty: { en: "Baki Qty", gu: "બાકી નંગ" },
  colDays: { en: "Days", gu: "દિવસ" },
};

export function translate(key: string, lang: LangKey): string {
  return translations[key]?.[lang] ?? key;
}
