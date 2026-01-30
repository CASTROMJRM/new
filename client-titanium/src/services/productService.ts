/* eslint-disable @typescript-eslint/no-explicit-any */
import { API } from "../api/api"; // tu archivo ya existente

export const getProducts = () => API.get("/products");
export const getProduct = (id: string) => API.get(`/products/${id}`);
export const createProduct = (data: any) => API.post("/products", data);
export const updateProduct = (id: string, data: any) => API.put(`/products/${id}`, data);
export const deleteProduct = (id: string) => API.delete(`/products/${id}`);
