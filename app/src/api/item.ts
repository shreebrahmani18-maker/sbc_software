import { api } from "./client";

export type Item = {
  ItemID: number;
  ItemName: string;
  SizeID: number;
  Size: string;
  Rate: number;
  ItemStock: number | null;
  CompanyID: number;
};

export const itemApi = {
  list: (search = "") => api.get<Item[]>(`/api/items?search=${encodeURIComponent(search)}`),
  create: (itemName: string, sizeId: number, rate: string, stock: string) =>
    api.post<{ message: string; itemId: number }>("/api/items", { itemName, sizeId, rate, stock }),
  update: (
    itemId: number,
    itemName: string,
    sizeId: number,
    editedSizeId: number,
    editedItemName: string,
    rate: string,
    stock: string
  ) =>
    api.put<{ message: string }>(`/api/items/${itemId}`, {
      itemName,
      sizeId,
      editedSizeId,
      editedItemName,
      rate,
      stock,
    }),
  remove: (itemId: number) => api.delete<{ message: string }>(`/api/items/${itemId}`),
};
