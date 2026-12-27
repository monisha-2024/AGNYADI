import API from "./api";

export const registerUser = async (userData) => {
  const response = await API.post("accounts/register/", userData);
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await API.post("accounts/login/", credentials);

  localStorage.setItem("access_token", response.data.access);
  localStorage.setItem("refresh_token", response.data.refresh);

  return response.data;
};

export const logoutUser = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
};