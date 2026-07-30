import client from "./client";

export async function sendConnectionRequest(username) {
  const res = await client.post("/connections/request", { username });
  return res.data;
}

export async function getPendingRequests() {
  const res = await client.get("/connections/requests");
  return res.data.data;
}

export async function acceptConnectionRequest(requestId) {
  const res = await client.post("/connections/accept", { requestId });
  return res.data;
}

export async function rejectConnectionRequest(requestId) {
  const res = await client.post("/connections/reject", { requestId });
  return res.data;
}

export async function getConnections() {
  const res = await client.get("/connections");
  return res.data.data;
}