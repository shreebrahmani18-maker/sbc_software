import { api } from "./client";

export type PlateSize = { SizeID: number; Size: string };

export const plateSizeApi = {
  list: () => api.get<PlateSize[]>("/api/plate-sizes"),
  create: (size: string) => api.post<{ message: string; sizeId: number }>("/api/plate-sizes", { size }),
  update: (sizeId: number, size: string, editedSize: string) =>
    api.put<{ message: string }>(`/api/plate-sizes/${sizeId}`, { size, editedSize }),
  remove: (sizeId: number) => api.delete<{ message: string }>(`/api/plate-sizes/${sizeId}`),
};
