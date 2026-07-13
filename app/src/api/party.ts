import { api } from "./client";

export type Party = {
  PartyID: number;
  PartyName: string;
  ResidenceAddress: string;
  MobileNo1: string;
  MobileNo2: string;
  IdentityNo: string;
  IdentityName: string;
  IDProofType: string | null;
  DefenceNo: string;
};

export type PartyInput = {
  partyName: string;
  address: string;
  mobileNo1: string;
  mobileNo2: string;
  identityNo: string;
  identityName: string;
  idProofType: string;
  defenceNo: string;
};

export const partyApi = {
  list: (search = "") => api.get<Party[]>(`/api/parties?search=${encodeURIComponent(search)}`),
  create: (input: PartyInput) => api.post<{ message: string; partyId: number }>("/api/parties", input),
  update: (partyId: number, input: PartyInput & { editedMobileNo1: string }) =>
    api.put<{ message: string }>(`/api/parties/${partyId}`, input),
  remove: (partyId: number) => api.delete<{ message: string }>(`/api/parties/${partyId}`),
};
