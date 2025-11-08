import { apiFetch } from "../api/http";

const API_BASE = "/api/tauruses";

function buildQuery(params = {}) {
  const qs = new URLSearchParams();

  // pagination
  if (params.page) qs.set("pagination[page]", params.page);
  if (params.pageSize) qs.set("pagination[pageSize]", params.pageSize);

  // sort (optional)
  qs.set("sort", "id:desc");

  // filters -> asume formato de Strapi v4
  if (params.filters) {
    const f = params.filters;
    // Modelo exact
    if (f.Modelo) qs.set("filters[Modelo][$eq]", f.Modelo);
    if (f.Estatus) qs.set("filters[Estatus][$eq]", f.Estatus);
    if (f.Anclado !== undefined) qs.set("filters[Anclado][$eq]", f.Anclado);
    if (f.Cuatro_G !== undefined) qs.set("filters[Cuatro_G][$eq]", f.Cuatro_G);
    if (f.Responsable) qs.set("filters[Responsable][$containsi]", f.Responsable);
    if (f.FechaInicioFrom) qs.set("filters[Fecha_Inicio][$gte]", f.FechaInicioFrom);
    if (f.FechaInicioTo) qs.set("filters[Fecha_Inicio][$lte]", f.FechaInicioTo);
    // global search across Modelo, Numero_Serie, Responsable (simple contains any)
    if (f.q) {
      // Strapi doesn't support OR free text query easily; using containsi on multiple fields
      qs.set("filters[$or][0][Modelo][$containsi]", f.q);
      qs.set("filters[$or][1][Numero_Serie][$containsi]", f.q);
      qs.set("filters[$or][2][Responsable][$containsi]", f.q);
    }
  }

  // fields and populate if needed
  // return string
  return qs.toString();
}

export async function getTaurus({ page = 1, pageSize = 10, filters = {} } = {}) {
  const q = buildQuery({ page, pageSize, filters });
  const res = await apiFetch(`${API_BASE}?${q}`);
  // res should include { data: [...], meta: { pagination: { page, pageSize, pageCount, total } } }
  return res;
}

export function createTaurus(payload) {
  console.log("Creating Taurus with payload:", payload);
  const data = payload;
  return apiFetch(`${API_BASE}`, {
    method: "POST",
    body: JSON.stringify({ data: payload }),
    headers: { "Content-Type": "application/json" },
  });
}

export function updateTaurus(id, payload) {
  return apiFetch(`${API_BASE}/${id}`, {
    method: "PUT",
    body: JSON.stringify({ data: payload }),
    headers: { "Content-Type": "application/json" },
  });
}

export function deleteTaurus(id) {
  return apiFetch(`${API_BASE}/${id}`, {
    method: "DELETE",
  });
}

export async function getTaurusById({id}) {
  const res = await apiFetch(`${API_BASE}/${id}`);
  return res;
}

export async function countTaurusByStatus(status) {
  console.log("Counting Taurus with status:", status);
  const res = await apiFetch(
    `${API_BASE}?filters[Estatus][$eq]=${encodeURIComponent(status)}&pagination[pageSize]=0`
  );
  return res.meta?.pagination?.total || 0;
}
