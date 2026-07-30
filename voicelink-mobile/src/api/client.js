import axios from "axios";
import * as SecureStore from "expo-secure-store";

// Use your computer's LAN IP when testing on a physical device — not localhost.
const BASE_URL = "http://192.168.43.181:5000/api";

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

client.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default client;
export { BASE_URL };