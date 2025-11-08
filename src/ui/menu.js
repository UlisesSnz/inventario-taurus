import { navigate } from '../main.js'

export function initMenu() {
  document.querySelectorAll(".card[data-route]").forEach(card => {
    card.addEventListener("click", () => {
      const route = card.getAttribute("data-route");
      navigate(route);
    });
  });

  console.log("Menú cargado");
}
