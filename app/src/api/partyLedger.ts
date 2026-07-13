import { api } from "./client";

export type LedgerRow = {
  SerialNo: number;
  ReturnDate: string;
  ItemName: string;
  Description: string;
  Qty: number | null;
  BakiQty: number;
  BakiDays: number;
  Rate: number;
  Amount: number | null;
  Outstanding: number | null;
};

export const partyLedgerApi = {
  defaultFromDate: (partyId: number) => api.get<{ ChallanDate: string } | null>(`/api/party-ledger/default-from-date/${partyId}`),
  getLedger: (partyId: number, fromDate: string, toDate: string) =>
    api.get<LedgerRow[]>(`/api/party-ledger?partyId=${partyId}&fromDate=${fromDate}&toDate=${toDate}`),
};
