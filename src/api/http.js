import { API_URL } from "../config.js";

export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (res.status === 204 || res.status === 205) {
    return { success: true };
  }

  const data = await res.json().catch(() => null); // por si viene vacío

  if (!res.ok) {
    throw new Error(data?.error?.message || "Error en solicitud");
  }

  return data;
}
