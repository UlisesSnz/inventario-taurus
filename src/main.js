// Definimos rutas y su vista
const routes = {
  "/": { view: "/src/views/login.html", protected: false },
  "/login": { view: "/src/views/login.html", protected: false },
  "/dashboard": { view: "/src/views/dashboard.html", protected: true },
  "/about": { view: "/src/views/about.html", protected: true },
  "/users": { view: "/src/views/users.html", protected: true },
  "/menu": { view: "/src/views/menu.html", protected: true },
  "/404": { view: "/src/views/404.html", protected: false }
};

// Función principal de navegación
export async function navigate(path, replace = false) {
  let routePath = path;
  const token = localStorage.getItem("token");

  // Evitar login si ya hay token
  if ((routePath === "/" || routePath === "/login") && token) {
    routePath = "/menu";
  }

  // Protege rutas
  if (routes[routePath]?.protected && !token) {
    routePath = "/login";
  }

  // Obtenemos la ruta correcta
  const route = routes[routePath] || routes["/404"];

  // Cargar la vista
  const html = await fetch(route.view).then(res => res.text());
  document.getElementById("app").innerHTML = html;

  // Actualiza la URL sin recargar
  if (replace) {
    window.history.replaceState({}, "", routePath);
  } else {
    window.history.pushState({}, "", routePath);
  }

  // Cargar JS específico de la página
  switch(routePath) {
    case "/":
      import("./ui/login.js").then(m => m.initLogin && m.initLogin());
      break;
    case "/login":
      import("./ui/login.js").then(m => m.initLogin && m.initLogin());
      break;
    case "/dashboard":
      import("./ui/dashboard.js").then(m => m.initDashboard && m.initDashboard());
      break;
    case "/about":
      import("./ui/about.js").then(m => m.initAbout && m.initAbout());
      break;
    case "/users":
      import("./ui/users.js").then(m => m.initUsers && m.initUsers());
      break;
    case "/menu":
      import("./ui/menu.js").then(m => m.initMenu && m.initMenu());
      break;
  }

  returnMenu();
  attachLogout();
  console.log("Navegando a:", routePath);
}

// Manejar botón atrás/adelante
window.onpopstate = () => {
  // Reemplaza la vista actual sin volver a añadir al historial
  navigate(window.location.pathname, true);
};

// Cargar vista inicial
window.addEventListener("load", () => {
  navigate(window.location.pathname, true);
});

async function attachLogout() {
  const btnLogout = document.getElementById("button-logout");
  if (btnLogout) {
    const newBtn = btnLogout.cloneNode(true);
    btnLogout.replaceWith(newBtn);

    newBtn.addEventListener("click", () => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("userId");
      localStorage.removeItem("roleId");
      localStorage.removeItem("roleName");
      navigate("/login", true);
    });
  }
}

async function returnMenu() {
  const btnReturnMenu = document.getElementById("button-return-menu");
  if (btnReturnMenu) {
    const newBtn = btnReturnMenu.cloneNode(true);
    btnReturnMenu.replaceWith(newBtn);
    
    newBtn.addEventListener("click", () => {
      navigate("/menu", true);
    });
  }
}

export function showToast(msg, type = "success") {
  const toast = document.createElement("div");
  toast.textContent = msg;
  toast.className = `
    fixed bottom-5 right-5 px-4 py-3 rounded shadow
    text-white font-semibold z-50 transition-opacity duration-300
    ${type === "success" ? "bg-green-600" : "bg-red-600"}
  `;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = 0;
    setTimeout(() => toast.remove(), 500);
  }, 2000);
}
