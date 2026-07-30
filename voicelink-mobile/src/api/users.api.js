import client from "./client";

export async function searchUsers(query) {
  const res = await client.get("/users/search", { params: { query } });
  return res.data.data;
}