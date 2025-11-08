import { getTaurus, getTaurusById, createTaurus, updateTaurus, deleteTaurus } from "../api/taurus";

let state = {
  page: 1,
  pageSize: 10,
  total: 0,
  pageCount: 1,
  filters: {},
  editingId: null,
};

export function initDashboard() {
  initTaurusPage();
}

function getRoleId() {
  return parseInt(localStorage.getItem("roleId"));
}

function getUserId() {
  return parseInt(localStorage.getItem("userId"));
}

/* ------------------ Toast ------------------ */
function showToast(msg, type = "success") {
  const root = document.getElementById("toastRoot");
  const el = document.createElement("div");
  el.className = `mb-2 px-4 py-2 rounded shadow text-white ${type === "success" ? "bg-green-600" : "bg-red-600"}`;
  el.textContent = msg;
  root.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 2500);
}

/* ------------------ Init ------------------ */
function initTaurusPage() {
  // UI refs
  const btnAdd = document.getElementById("btnAddTaurus");
  const closeModalBtn = document.getElementById("closeModalTaurus");
  const cancelBtn = document.getElementById("cancelTaurus");
  const saveBtn = document.getElementById("saveTaurus");

  document.getElementById("pageSize").addEventListener("change", (e) => {
    state.pageSize = parseInt(e.target.value);
    state.page = 1;
    loadTable();
  });

  document.getElementById("prevPage").addEventListener("click", () => {
    if (state.page > 1) {
      state.page--;
      loadTable();
    }
  });
  document.getElementById("nextPage").addEventListener("click", () => {
    if (state.page < state.pageCount) {
      state.page++;
      loadTable();
    }
  });

  // filters
  document.getElementById("btnApplyFilters").addEventListener("click", applyFilters);
  document.getElementById("btnResetFilters").addEventListener("click", resetFilters);
  document.getElementById("globalSearch").addEventListener("keyup", debounce(() => {
    const q = document.getElementById("globalSearch").value.trim();
    state.filters.q = q || undefined;
    state.page = 1;
    loadTable();
  }, 400));

  // modal open
  btnAdd.addEventListener("click", () => openModalForCreate());

  // modal close
  closeModalBtn.addEventListener("click", closeModal);
  cancelBtn.addEventListener("click", closeModal);

  // form submit
  document.getElementById("taurusForm").addEventListener("submit", handleSave);

  // initial load
  loadTable();
}

/* ------------------ Filters ------------------ */
function applyFilters() {
  const modelo = document.getElementById("filterModelo").value;
  const estatus = document.getElementById("filterEstatus").value;
  const responsable = document.getElementById("filterResponsable").value.trim();
  const anclado = document.getElementById("filterAnclado").value;
  const cuatroG = document.getElementById("filterCuatroG").value;
  const fechaInicio = document.getElementById("filterFechaInicio").value;
  const fechaFinal = document.getElementById("filterFechaFinal").value;

  state.filters = {
    Modelo: modelo || undefined,
    Estatus: estatus || undefined,
    Responsable: responsable || undefined,
    Anclado: anclado === "" ? undefined : (anclado === "true"),
    Cuatro_G: cuatroG === "" ? undefined : (cuatroG === "true"),
    FechaInicioFrom: fechaInicio || undefined,
    FechaInicioTo: fechaFinal || undefined,
  };

  state.page = 1;
  loadTable();
}

function resetFilters() {
  document.getElementById("filterModelo").value = "";
  document.getElementById("filterEstatus").value = "";
  document.getElementById("filterResponsable").value = "";
  document.getElementById("filterAnclado").value = "";
  document.getElementById("filterCuatroG").value = "";
  document.getElementById("filterFechaInicio").value = "";
  document.getElementById("filterFechaFinal").value = "";
  state.filters = {};
  state.page = 1;
  loadTable();
}

/* ------------------ Load Table ------------------ */
async function loadTable() {
  const tbody = document.getElementById("taurusTableBody");
  tbody.innerHTML = `<tr><td colspan="9" class="text-center py-8">Cargando...</td></tr>`;

  try {
    const res = await getTaurus({ page: state.page, pageSize: state.pageSize, filters: state.filters });
    // res.data, res.meta.pagination
    const list = res.data || [];
    const meta = res.meta?.pagination || { page: 1, pageSize: state.pageSize, pageCount: 1, total: list.length };

    state.page = meta.page;
    state.pageSize = meta.pageSize;
    state.pageCount = meta.pageCount;
    state.total = meta.total;

    renderTableRows(list);
    updatePaginationUI();

    document.getElementById("resultsInfo").textContent = `${state.total} registro(s)`;
  } catch (err) {
    console.error(err);
    tbody.innerHTML = `<tr><td colspan="9" class="text-center py-8 text-red-600">Error cargando datos</td></tr>`;
  }
}

function renderTableRows(list) {
  const tbody = document.getElementById("taurusTableBody");
  tbody.innerHTML = "";

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="9" class="text-center py-6 text-gray-600">No hay registros</td></tr>`;
    return;
  }

  const currentRole = getRoleId();
  const currentUserId = getUserId();

  list.forEach(item => {
    // Strapi v4 returns item.id and item.attributes
    const id = item.documentId ?? (item._documentId || "");
    const attr = item.attributes ?? item;

    const modelo = attr.Modelo ?? "";
    const numero = attr.Numero_Serie ?? "";
    const estatus = attr.Estatus ?? "";
    const anclado = !!attr.Anclado;
    const cuatroG = !!attr.Cuatro_G;
    const fechaInicio = attr.Fecha_Inicio ? formatDate(attr.Fecha_Inicio) : "";
    const responsable = attr.Responsable ?? "";

    const isAdmin = currentRole === 3;
    const isSupervisor = currentRole === 4;
    const canEdit = isAdmin || isSupervisor;
    const canDelete = isAdmin;

    // buttons always visible but possibly disabled
    const editDisabled = !canEdit ? "disabled" : "";
    const deleteDisabled = !canDelete ? "disabled" : "";

    const editOpacity = canEdit ? "" : "opacity-40 cursor-not-allowed";
    const deleteOpacity = canDelete ? "" : "opacity-40 cursor-not-allowed";

    const row = document.createElement("tr");
    row.className = "hover:bg-gray-50";

    row.innerHTML = `
      <td class="px-4 py-3 border-b text-sm">${id}</td>
      <td class="px-4 py-3 border-b text-sm">${escapeHtml(modelo)}</td>
      <td class="px-4 py-3 border-b text-sm">${escapeHtml(numero)}</td>
      <td class="px-4 py-3 border-b text-sm">${escapeHtml(estatus)}</td>
      <td class="px-4 py-3 border-b text-sm">${anclado ? "Sí" : "No"}</td>
      <td class="px-4 py-3 border-b text-sm">${cuatroG ? "Sí" : "No"}</td>
      <td class="px-4 py-3 border-b text-sm">${escapeHtml(fechaInicio)}</td>
      <td class="px-4 py-3 border-b text-sm">${escapeHtml(responsable)}</td>
      <td class="px-4 py-3 border-b text-sm flex items-center gap-2">
        <button class="edit-btn p-1 rounded ${editOpacity}" data-id="${id}" ${editDisabled} title="${canEdit ? 'Editar' : 'Sin permiso'}">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 ${canEdit ? 'text-blue-600' : 'text-gray-400'}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16.862 3.487l3.651 3.651a1.5 1.5 0 010 2.121l-9.01 9.01a1.5 1.5 0 01-.708.39l-5.123 1.28a.75.75 0 01-.912-.912l1.28-5.123a1.5 1.5 0 01.39-.708l9.01-9.01a1.5 1.5 0 012.122 0z"/>
          </svg>
        </button>

        <button class="delete-btn p-1 rounded ${deleteOpacity}" data-id="${id}" ${deleteDisabled} title="${canDelete ? 'Eliminar' : 'Sin permiso'}">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 ${canDelete ? 'text-red-600' : 'text-gray-400'}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </td>
    `;

    tbody.appendChild(row);
  });

    // attach event listeners (delegation simple)
    tbody.querySelectorAll(".edit-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            if (btn.disabled) return;
            const id = btn.dataset.id;
            openModalForEdit(id);
        });
    });

    tbody.querySelectorAll(".delete-btn").forEach(btn => {
        btn.addEventListener("click", async (e) => {
            if (btn.disabled) return;
                const id = btn.dataset.id;
            if (!confirm("¿Eliminar este registro?")) return;
            try {
                await deleteTaurus(id);
                showToast("Eliminado");
                loadTable();
            } catch (err) {
                console.error(err);
                showToast("Error al eliminar", "error");
            }
        });
    });
}

/* ------------------ Modal / Form ------------------ */
function openModalForCreate() {
  state.editingId = null;
  document.getElementById("modalTaurusTitle").textContent = "Agregar Taurus";
  resetFormFields();
  toggleModal(true);
}

async function openModalForEdit(id) {
  try {
    const res = await getTaurusById({ id });
    console.log("Fetched Taurus for edit:", res);
    if (!res || !res.data) {
      throw new Error("Error al obtener el registro para edición");
    }

    const item = res.data;
    state.editingId = id;

    document.getElementById("modalTaurusTitle").textContent = `Editar Taurus #${id}`;
    document.getElementById("Modelo").value = item.Modelo ?? "";
    document.getElementById("Numero_Serie").value = item.Numero_Serie ?? "";
    document.getElementById("Estatus").value = item.Estatus ?? "";
    document.getElementById("Disipacion").checked = !!item.Disipacion;
    document.getElementById("Cuatro_G").checked = !!item.Cuatro_G;
    document.getElementById("Anclado").checked = !!item.Anclado;
    document.getElementById("Actualizado").checked = !!item.Actualizado;
    document.getElementById("Contenido_Actualizado").checked = !!item.Contenido_Actualizado;
    document.getElementById("Fecha_Inicio").value = item.Fecha_Inicio ? item.Fecha_Inicio.split("T")[0] : "";
    document.getElementById("Fecha_Final").value = item.Fecha_Final ? item.Fecha_Final.split("T")[0] : "";
    document.getElementById("Responsable").value = item.Responsable ?? "";

    toggleModal(true);
  } catch (err) {
    console.error(err);
    showToast("Error al cargar para editar", "error");
  }
}

function toggleModal(show) {
  const modal = document.getElementById("modalTaurus");
  if (show) modal.classList.remove("hidden");
  else modal.classList.add("hidden");
}

function closeModal() {
  toggleModal(false);
  resetFormFields();
  state.editingId = null;
}

function resetFormFields() {
  document.getElementById("taurusForm").reset();
}

/* ------------------ Save (create / update) ------------------ */
async function handleSave(e) {
  e.preventDefault();

  // validation basic
  const modelo = document.getElementById("Modelo").value;
  const numero = document.getElementById("Numero_Serie").value.trim();
  const estatus = document.getElementById("Estatus").value;
  const fechaInicio = document.getElementById("Fecha_Inicio").value;
  const responsable = document.getElementById("Responsable").value.trim();

  if (!modelo || !numero || !estatus || !fechaInicio || !responsable) {
    showToast("Completa los campos obligatorios", "error");
    return;
  }

  const payload = {
    Modelo: modelo,
    Numero_Serie: numero,
    Estatus: estatus,
    Disipacion: document.getElementById("Disipacion").checked,
    Cuatro_G: document.getElementById("Cuatro_G").checked,
    Anclado: document.getElementById("Anclado").checked,
    Actualizado: document.getElementById("Actualizado").checked,
    Contenido_Actualizado: document.getElementById("Contenido_Actualizado").checked,
    Fecha_Inicio: fechaInicio,
    Fecha_Final: document.getElementById("Fecha_Final").value || null,
    Responsable: responsable,
  };

  try {
    if (state.editingId) {
      await updateTaurus(state.editingId, payload);
      showToast("Actualizado");
    } else {
      await createTaurus(payload);
      showToast("Creado");
    }
    closeModal();
    loadTable();
  } catch (err) {
    console.error(err);
    showToast("Error al guardar", "error");
  }
}

/* ------------------ UI helpers ------------------ */
function updatePaginationUI() {
  document.getElementById("currentPage").textContent = `${state.page} / ${state.pageCount}`;
  document.getElementById("paginationInfo").textContent = `Mostrando ${state.pageSize} por página — ${state.total} total`;
  document.getElementById("prevPage").disabled = state.page <= 1;
  document.getElementById("nextPage").disabled = state.page >= state.pageCount;
  document.getElementById("pageSize").value = state.pageSize;
}

/* ------------------ Util ------------------ */
function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString();
}

function debounce(fn, ms = 300) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn.apply(this, args), ms);
  };
}
