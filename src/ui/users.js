import { getUsers, createUser, deleteUser, updateUser } from "../api/users.js";
import { apiFetch } from "../api/http.js";
import { showToast } from "../main.js";

export function initUsers() {
  bindUI();
  loadUsers();
  loadRoles();
}

function bindUI() {
    const btnAgregar = document.getElementById("btnAgregarUsuario");
    const modal = document.getElementById("modalUsuario");
    const btnCancelar = document.getElementById("btnCancelar");
    const form = document.getElementById("formUsuario");

    if (btnAgregar) {
    btnAgregar.onclick = () => {
        openModal();
    };
    }

    if (btnCancelar) {
    btnCancelar.onclick = () => {
        closeModal();
    };
    }

    if (form) {
    form.onsubmit = handleSaveUser;
    }

    // cerrar modal con ESC
    document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.classList.contains("hidden")) closeModal();
    });
}

function openModal(title = "Agregar Usuario") {
  const modal = document.getElementById("modalUsuario");
  if (!modal) return;

  document.getElementById("modalTitulo").textContent = title;

  const passwordInput = document.getElementById("password");
  const roleSelect = document.getElementById("role");

  if (title.includes("Editar")) {
    passwordInput.removeAttribute("required");
    roleSelect.removeAttribute("required");
  } else {
    passwordInput.setAttribute("required", "");
    roleSelect.setAttribute("required", "");
  }

  modal.classList.remove("hidden");
}

function closeModal() {
  const modal = document.getElementById("modalUsuario");
  if (!modal) return;
  modal.classList.add("hidden");
  const form = document.getElementById("formUsuario");
  if (form) form.reset();
}

async function loadUsers() {
  const tbody = document.getElementById("usersTableBody");
  if (!tbody) return;

  tbody.innerHTML = `
    <tr>
      <td colspan="4" class="text-center py-8">
        <div class="inline-flex items-center gap-3">
          <svg class="w-6 h-6 animate-spin text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
          </svg>
          <span class="text-gray-600">Cargando usuarios...</span>
        </div>
      </td>
    </tr>
  `;

  try {
    const data = await getUsers();
    tbody.innerHTML = "";

    if (!data || !data.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="4" class="text-center py-6 text-gray-600">No hay usuarios</td>
        </tr>
      `;
      return;
    }

    const currentUserRole = parseInt(localStorage.getItem("roleId"));
    const currentUserId = parseInt(localStorage.getItem("userId"));

    for (const user of data) {
      const row = document.createElement("tr");
      row.className = "hover:bg-gray-50";

      const isSelf = user.id === currentUserId;
      const isAdmin = currentUserRole === 3;

      const canEdit = isAdmin || isSelf;
      const canDelete = isAdmin && !isSelf;

      row.innerHTML = `
      <td class="px-4 py-3 border-b text-sm text-gray-700">${user.id}</td>
      <td class="px-4 py-3 border-b text-sm text-gray-700">${escapeHtml(user.username ?? "")}</td>
      <td class="px-4 py-3 border-b text-sm text-gray-700">${escapeHtml(user.email ?? "")}</td>
      <td class="px-4 py-3 border-b text-sm text-gray-700 flex items-center gap-2">

        <!-- Botón Editar -->
        <button 
          class="editar-usuario p-1 rounded ${canEdit ? "hover:bg-blue-100 cursor-pointer" : "opacity-40 cursor-not-allowed"}"
          data-id="${user.id}"
          ${canEdit ? "" : "disabled"}
          title="${canEdit ? "Editar" : "Sin permiso para editar"}"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 ${canEdit ? "text-blue-600 hover:text-blue-800" : "text-gray-400"}"
            fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M16.862 3.487l3.651 3.651a1.5 1.5 0 010 2.121l-9.01 9.01a1.5 1.5 0 01-.708.39l-5.123 1.28a.75.75 0 01-.912-.912l1.28-5.123a1.5 1.5 0 01.39-.708l9.01-9.01a1.5 1.5 0 012.122 0z" />
          </svg>
        </button>

        <!-- Botón Eliminar -->
        <button 
          class="borrar-usuario p-1 rounded ${canDelete ? "hover:bg-red-100 cursor-pointer" : "opacity-40 cursor-not-allowed"}"
          data-id="${user.id}"
          ${canDelete ? "" : "disabled"}
          title="${canDelete ? "Eliminar" : "Sin permiso para eliminar"}"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 ${canDelete ? "text-red-600 hover:text-red-800" : "text-gray-400"}"
            fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

      </td>
    `;

      tbody.appendChild(row);
    }

  } catch (err) {
    console.error(err);
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="text-center py-6 text-red-500">Error cargando usuarios</td>
      </tr>
    `;
  }
}

// evita inyección básica
function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// manejar guardar usuario (registro público)
async function handleSaveUser(e) {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const role = parseInt(document.getElementById("role").value);

  if (!username || !email || !password || !role) {
    alert("Todos los campos son obligatorios");
    return;
  }

  try {
    await createUser({ username, email, password, role });

    closeModal();
    loadUsers();

  } catch (error) {
    console.error(error);
    alert("Error creando usuario");
  }
}

async function loadRoles() {
  try {
    const data = await apiFetch("/api/users-permissions/roles");

    const select = document.getElementById("role");
    select.innerHTML = `<option value="">Seleccione un rol</option>`;

    const filtered = data.roles.filter(role =>
      role.type !== "authenticated" &&
      role.type !== "public"
    );

    filtered.forEach(role => {
      const opt = document.createElement("option");
      opt.value = role.id;
      opt.textContent = role.name;
      select.appendChild(opt);
    });

  } catch (error) {
    console.error("Error cargando roles", error);
  }
}

document.addEventListener("click", async (e) => {
  const id = e.target.dataset.id;

  // Editar
  if (e.target.closest(".editar-usuario")) {
    const id = e.target.closest(".editar-usuario").dataset.id;
    handleEditUser(id);
  }

  // Borrar
  if (e.target.closest(".borrar-usuario")) {
    const id = e.target.closest(".borrar-usuario").dataset.id;
    console.log("Eliminar usuario ID:", id);
    if (!confirm("¿Seguro que deseas eliminar este usuario?")) return;
    try {
      await deleteUser(id);
      loadUsers();
    } catch (error) {
      alert("No autorizado para eliminar");
      console.error(error);
    }
  }
});

async function handleEditUser(userId) {
  try {
    const user = await apiFetch(`/api/users/${userId}`);
    if (!user) return;

    const currentUserId = parseInt(localStorage.getItem("userId"));
    const isSelf = userId == currentUserId;

    openModal("Editar Usuario");

    document.getElementById("username").value = user.username;
    document.getElementById("email").value = user.email;
    document.getElementById("password").value = "";
    document.getElementById("role").value = user.role?.id || "";

    const roleSelect = document.getElementById("role");
    roleSelect.disabled = isSelf;

    const form = document.getElementById("formUsuario");

    form.onsubmit = async (e) => {
      e.preventDefault();

      const updated = {
        username: document.getElementById("username").value.trim(),
        email: document.getElementById("email").value.trim(),
      };

      const password = document.getElementById("password").value.trim();
      if (password) updated.password = password;

      if (!isSelf) {
        const newRole = document.getElementById("role").value;
        if (newRole) updated.role = parseInt(newRole);
      }

      try {
        await updateUser(userId, updated);
        closeModal();
        loadUsers();
        showToast("Usuario actualizado");
      } catch (error) {
        console.error(error);
        showToast("Error al actualizar", "error");
      }
    };

  } catch (error) {
    console.error("Error cargando usuario:", error);
    showToast("Error al cargar datos", "error");
  }
}
