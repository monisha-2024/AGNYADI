import API from "./api";

export const getProducts = async () => {
  const response = await API.get("products/");
  return response.data;
};

export const getCategories = async () => {
  const response = await API.get("products/categories/");
  return response.data;
};

export const getProductDetails = async (id) => {
  const response = await API.get(`products/${id}/`);
  return response.data;
};