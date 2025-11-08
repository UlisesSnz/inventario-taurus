import { login } from "../api/login.js";
import { navigate } from "../main.js";

export function initLogin() {
  const token = localStorage.getItem("token");
  if (token) {
    navigate("/menu");
    return;
  }
  console.log("Inicializando login");
  const form = document.getElementById("loginForm");
  const btn = form.querySelector("button[type='submit']");
  const errorBox = document.getElementById("loginError");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorBox.style.display = "none";
    btn.disabled = true;
    btn.textContent = "Cargando...";

    try {
      await login(form.email.value, form.password.value);
      navigate("/menu");
    } catch (err) {
      errorBox.textContent = err.message;
      errorBox.style.display = "block";
    } finally {
      btn.disabled = false;
      btn.textContent = "Ingresar";
    }
  });
}
