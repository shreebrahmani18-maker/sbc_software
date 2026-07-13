import { api } from "./client";

export type ReturnHistoryRow = {
  ChalanReturnID: number;
  ChalanDetailID: number;
  ItemName: string;
  Size: string;
  Qty: number;
  Rate: number;
  ReturnQty: number;
  ReturnDate: string;
  TotalDays: number;
  SafaiKharch: number;
  TotalAmount: number;
  LeftQty: number;
};

export const challanReturnApi = {
  history: (chalanId: number) => api.get<ReturnHistoryRow[]>(`/api/challan-returns/chalan/${chalanId}/history`),
  save: (input: {
    chalanId: number;
    chalanDetailId: number;
    returnQty: number;
    returnDate: string;
    rate: number;
    leftQty: number;
    lastChalanDate: string;
    cleaningCharge: number;
  }) => api.post<{ message: string; totalDays: number; totalRent: number }>("/api/challan-returns", input),
  remove: (challanReturnId: number) => api.delete<{ message: string }>(`/api/challan-returns/${challanReturnId}`),
};
