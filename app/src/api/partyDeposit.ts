import { api } from "./client";

export type PartyDeposit = {
  PartyDepositeID: number;
  PartyID: number;
  Deposite: number;
  DepositeDate: string;
  PartyName: string;
  ChalanNo: number;
  IsChalan: boolean;
};

export const partyDepositApi = {
  list: () => api.get<PartyDeposit[]>("/api/party-deposits"),
  create: (partyId: number, deposit: string, depositDate: string) =>
    api.post<{ message: string }>("/api/party-deposits", { partyId, deposit, depositDate }),
  remove: (partyDepositeId: number) => api.delete<{ message: string }>(`/api/party-deposits/${partyDepositeId}`),
};
