import apiClient, { getShared } from "./client";

export async function getCurrentApplication() {
  const response = await getShared(`/applications/me`);
  return response.data;
}

export async function getCurrentApplications() {
  const response = await getShared("/applications/me/all");
  return response.data;
}

export async function getApplicantCV(postingId, applicationId) {
  const response = await getShared(`/postings/${postingId}/applicants/${applicationId}/cv`);
  return response.data;
}

export async function getApplication(id) {
  const response = await getShared(`/applications/${id}`);
  return response.data;
}

export async function createApplication(data) {
  const response = await apiClient.post(`/applications/me`, data);
  return response.data;
}

export async function updateApplication(id, data) {
  const response = await apiClient.put(`/applications/${id}`, data);
  return response.data;
}

export async function deleteApplication(id) {
  const response = await apiClient.delete(`/applications/${id}`);
  return response.data;
}
