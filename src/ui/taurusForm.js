import { getTaurusById, updateTaurus, createTaurus } from "../api/taurus.js";

const modal = document.querySelector("#taurusModal");
const form = document.querySelector("#taurusForm");
const title = document.querySelector("#formTitle");

let currentId = null;

// Abrir en modo edición
export async function openEditForm(id) {
  currentId = id;
  title.textContent = "Editar Taurus";
  modal.style.display = "block";

  const { data } = await getTaurusById(id);
  const attrs = data.attributes;

  form.Modelo.value = attrs.Modelo;
  form.Numero_Serie.value = attrs.Numero_Serie;
  form.Estatus.value = attrs.Estatus;
}

// Abrir en modo nuevo
export function openCreateForm() {
  currentId = null;
  title.textContent = "Nuevo Taurus";
  modal.style.display = "block";
  form.reset();
}

// Cerrar modal
export function closeForm() {
  modal.style.display = "none";
}

// Guardar cambios
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    Modelo: form.Modelo.value,
    Numero_Serie: form.Numero_Serie.value,
    Estatus: form.Estatus.value,
  };

  if (currentId) {
    await updateTaurus(currentId, data);
  } else {
    await createTaurus(data);
  }

  closeForm();
  window.location.reload(); // Recargar dashboard rápidamente
});

// Cerrar modal fuera del formulario
window.addEventListener("click", (e) => {
  if (e.target === modal) {
    closeForm();
  }
});
