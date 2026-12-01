import apiClient, { getShared } from "./client";

export async function getNotifications() {
  const response = await getShared("/notifications/me");
  return response.data;
}

export async function getHireStatus(applicationId) {
  const response = await getShared(`/notifications/hire/${applicationId}`);
  return response.data;
}

export async function sendHire(applicationId) {
  const response = await apiClient.post(`/notifications/hire/${applicationId}`);
  return response.data;
}

export async function markNotificationRead(id) {
  const response = await apiClient.put(`/notifications/${id}/read`);
  return response.data;
}

export async function markNotificationsRead() {
  await apiClient.put("/notifications/me/read");
}
