import axios from "axios";

const API_BASE_PATH = process.env.NEXT_PUBLIC_API_BASE_PATH || "/backend";

export const api = axios.create({
  baseURL: API_BASE_PATH,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});
