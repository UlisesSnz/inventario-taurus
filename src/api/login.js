import { API_URL, AUTH_URL } from "../config.js";

export async function login(email, password) {
  const res = await fetch(`${API_URL}${AUTH_URL}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier: email, password }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error?.message || "Credenciales incorrectas");
  }

  localStorage.setItem("token", data.jwt);
  localStorage.setItem("user", JSON.stringify(data.user));
  localStorage.setItem("userId", data.user.id);

  const userId = data.user.id;
  const userRes = await fetch(`${API_URL}/api/users/${userId}?populate=role`, {
    headers: { "Authorization": `Bearer ${data.jwt}` },
  });

  const userData = await userRes.json();

  if (!userRes.ok) {
    throw new Error("No se pudo obtener el rol del usuario");
  }
  console.log("Datos del usuario:", userData);
  const userRole = userData.role || null;

  if (userRole) {
    localStorage.setItem("roleId", userRole.id);
    localStorage.setItem("roleName", userRole.name);
  }

  return { ...data, role: userRole };
}
