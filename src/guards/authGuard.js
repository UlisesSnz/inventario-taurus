export function authGuard() {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "pages/login/index.html";
    return;
  }
}
