const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export function getToken() {
  return localStorage.getItem("learnexam_token");
}

export function setSession({ token, user }) {
  localStorage.setItem("learnexam_token", token);
  localStorage.setItem("learnexam_user", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("learnexam_token");
  localStorage.removeItem("learnexam_user");
}

export function getStoredUser() {
  const value = localStorage.getItem("learnexam_user");
  return value ? JSON.parse(value) : null;
}

export async function api(path, options = {}) {
  const token = getToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}
