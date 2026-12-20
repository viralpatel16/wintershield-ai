import api from "./api";

export async function getAgentInfo() {
  const response = await api.get("/agent/info");

  return response.data.data;
}

export async function sendAgentMessage(message) {
  const response = await api.post(
    "/agent/chat",
    { message },
    {
      timeout: 300000
    }
  );

  return response.data.data;
}