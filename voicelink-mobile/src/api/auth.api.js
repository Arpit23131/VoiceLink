import client from "./client";
import * as SecureStore from "expo-secure-store";

export async function signup({ username, displayName, password }) {
  const res = await client.post("/auth/signup", {
    username,
    displayName,
    password,
  });
  return res.data; // { message }
}

export async function login({ username, password }) {
  const res = await client.post("/auth/login", { username, password });
  const { token, user } = res.data.data;

  await SecureStore.setItemAsync("token", token);
  await SecureStore.setItemAsync("user", JSON.stringify(user));

  return { token, user };
}

export async function getMe() {
  const res = await client.get("/auth/me");
  return res.data.data;
}

export async function logout() {
  await SecureStore.deleteItemAsync("token");
  await SecureStore.deleteItemAsync("user");
}