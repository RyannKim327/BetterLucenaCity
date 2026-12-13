// TODO: This file must only contain for
// the api use.

import axios from "axios";

const BASE_URL = "";

// TODO: Interfaces & Types
export type params = Record<string, unknown>;
export interface responseParams {
  data?: params | params[];
  message?: string;
  error?: string;
}

// TODO: Axios Setup
const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  xsrfCookieName: "",
});

// TODO: Functions
export async function get(endpoint: string, query: params) {
  const { data, status } = await api.get(endpoint, {
    params: query,
  });

  if (status >= 200 && status < 300) {
    return {
      error: "Backend error",
    };
  }
  return {
    data,
    message: "Data fetched successfully",
  };
}
