import { api } from "./client";

export type Company = {
  CompanyID: number;
  CompanyName: string;
  Address1: string;
  Address2: string;
  Address3: string;
  Pincode: string;
  PhoneNumber: string;
  MobileNumber: string;
  MobileNumber1: string;
  MobileNumber2: string;
  CSTTinNo: string;
  GSTTinNo: string;
  CSTTinDate: string;
  GSTTinDate: string;
  OwerName: string; // sic: DB column is misspelled "Ower" in the original schema
};

export type CompanyInput = {
  companyName: string;
  address1: string;
  address2: string;
  address3: string;
  pincode: string;
  phoneNo: string;
  mobileNo: string;
  mobileNo1: string;
  mobileNo2: string;
  gstNo: string;
  cstDate: string;
  gstDate: string;
  ownerName: string;
};

export const companyApi = {
  list: (search = "") => api.get<Company[]>(`/api/companies?search=${encodeURIComponent(search)}`),
  create: (input: CompanyInput) => api.post<{ message: string; companyId: number }>("/api/companies", input),
  update: (companyId: number, input: CompanyInput & { editedCompanyName: string }) =>
    api.put<{ message: string }>(`/api/companies/${companyId}`, input),
};
