import { apiFetch } from "../api/http";

// Obtener todos los usuarios
export function getUsers() {
  return apiFetch("/api/users");
}

// Crear usuario
export function createUser({ username, email, password, role }) {
  return apiFetch("/api/users", {
    method: "POST",
    body: JSON.stringify({
      username,
      email,
      password,
      confirmed: true,
      role: role
    }),
  });
}

// Actualizar usuario
export function updateUser(id, data) {
  return apiFetch(`/api/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

// Eliminar usuario
export function deleteUser(id) {
  return apiFetch(`/api/users/${id}`, {
    method: "DELETE",
  });
}
