import { api } from "./client";

export type ChallanDetailLine = {
  ChalanDetailID: number;
  ChalanID: number;
  ItemID: number;
  ItemName: string;
  Size: string;
  Qty: number;
  Rate: number;
  Total: number;
  ReturnQty: number;
  LeftQty: number;
  LastChalanDate: string;
};

export type ChallanHeader = {
  ChalanID: number;
  ChalanNo: number;
  ChalanDate: string;
  PartyID: number;
  PartyName: string;
  SiteAddress: string;
  ChequeNo: string;
  DepositeAmount: number;
  MobileNo1: string;
};

export type ChallanBrowseRow = { ChalanID: number; PartyName: string; ChalanNo: number; ChalanDate: string; Total: number };

export const challanApi = {
  nextNumber: () => api.get<{ nextChallanNo: number }>("/api/challans/next-number"),
  getByNumber: (challanNo: number) => api.get<ChallanHeader | null>(`/api/challans/by-number/${challanNo}`),
  getByParty: (partyId: number) => api.get<ChallanBrowseRow[]>(`/api/challans/by-party/${partyId}`),
  getDetails: (challanId: number) => api.get<ChallanDetailLine[]>(`/api/challans/${challanId}/details`),
  createHeader: (input: {
    challanNo: number;
    challanDate: string;
    partyId: number;
    siteAddress: string;
    chequeNo: string;
    deposit: string;
  }) => api.post<{ challanId: number }>("/api/challans", input),
  updateHeader: (
    challanId: number,
    input: { challanNo: number; challanDate: string; partyId: number; chequeNo: string; deposit: string }
  ) => api.put<{ message: string }>(`/api/challans/${challanId}`, input),
  deleteChallan: (challanId: number) => api.delete<{ message: string }>(`/api/challans/${challanId}`),
  addLine: (challanId: number, itemId: number, qty: number, rate: string) =>
    api.post<{ message: string }>(`/api/challans/${challanId}/details`, { itemId, qty, rate }),
  updateLine: (challanId: number, detailId: number, itemId: number, qty: number, rate: string) =>
    api.put<{ message: string }>(`/api/challans/${challanId}/details/${detailId}`, { itemId, qty, rate }),
  deleteLine: (detailId: number) => api.delete<{ message: string }>(`/api/challans/details/${detailId}`),
};
