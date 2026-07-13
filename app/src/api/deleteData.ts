import { api } from "./client";

export const deleteDataApi = {
  deleteParty: (partyId: number) => api.delete<{ message: string }>(`/api/delete-data/party/${partyId}`),
};
