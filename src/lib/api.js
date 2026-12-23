import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_HOST || "",
  withCredentials: true,
});
const asset = (name) => `/assets/${name}`;
const problem = (err) =>
  err.response?.data?.error ||
  err.response?.data?.message ||
  "Something went wrong. Please try again.";
const money = (v) => `₹${Number(v || 0).toLocaleString("en-IN")}`;

export { api, asset, problem, money };
