import { api } from "./client";

export type KhatavahiEntry = {
  DescriptionID: number;
  PartyID: number;
  PartyName: string;
  DescriptionDate: string;
  KhatavahiDescription: string;
  Qty: number;
  Amount: number;
};

export const khatavahiApi = {
  list: () => api.get<KhatavahiEntry[]>("/api/khatavahi"),
  create: (partyId: number, description: string, qty: number, amount: string, date: string) =>
    api.post<{ message: string }>("/api/khatavahi", { partyId, description, qty, amount, date }),
  update: (descriptionId: number, partyId: number, description: string, qty: number, amount: string, date: string) =>
    api.put<{ message: string }>(`/api/khatavahi/${descriptionId}`, { partyId, description, qty, amount, date }),
  remove: (descriptionId: number) => api.delete<{ message: string }>(`/api/khatavahi/${descriptionId}`),
};
