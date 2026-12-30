const list = document.querySelector(".ranking");
const empty = document.querySelector(".empty");
const device = document.querySelector(".device");
const screenEl = document.querySelector(".screen");
const heroSearch = document.querySelector(".search--hero");
const navSearch = document.querySelector(".search--nav");
const heroInput = heroSearch.querySelector("input");
const navInput = navSearch.querySelector("input");

// Recorrido de la transición del buscador: buscador (60) + margen (20).
const DOCK_DISTANCE = 80;

// La página de cada plato manda su búsqueda como index.html?q=...
let query = new URLSearchParams(location.search).get("q") ?? "";
heroInput.value = query;
navInput.value = query;

let dishes = null;

function starRow(className) {
  const row = el("div", className);
  row.append(icon("assets/img/stars-small.svg"));
  return row;
}

function rating(review) {
  const node = el("div", "rating");
  const stars = el("div", "rating__stars");
  stars.setAttribute("role", "img");
  stars.setAttribute("aria-label", `${review.puntaje.toLocaleString("es-AR", { maximumFractionDigits: 1 })} de 5 estrellas`);

  // Fila apagada de fondo y, encima, la amarilla recortada según el puntaje.
  const fill = starRow("rating__row rating__row--fill");
  fill.style.clipPath = `inset(0 ${100 - (review.puntaje / 5) * 100}% 0 0)`;
  stars.append(starRow("rating__row rating__row--base"), fill);

  node.append(stars, el("span", "rating__count", `(${review.cantidad})`));
  return node;
}

function card(dish) {
  const item = el("li", "card");

  const badge = el("span", "card__rank");
  badge.append(el("span", "card__hash", "#"), el("span", "card__number", dish.puesto));

  const photo = el("div", "card__photo");
  if (dish.foto) photo.append(icon(dish.foto));

  const info = el("div", "card__info");
  const name = el("h3", "card__name");
  const link = el("a", "card__link", dish.plato);
  link.href = `plato.html?id=${dish.id}`;
  name.append(link);
  info.append(name, el("p", "card__place", dish.lugar.nombre));
  info.append(el("p", "card__detail", dish.lugar.direccion));
  info.append(rating(dish.review));

  item.append(photo, info, badge);
  return item;
}

function render() {
  if (!dishes) return;
  const results = dishes.filter((dish) => normalize(dish.plato).includes(normalize(query)));
  list.replaceChildren(...results.map(card));
  empty.textContent = results.length ? "" : "No encontramos ese plato o trago.";
}

async function load() {
  try {
    const data = await fetchData();

    document.querySelector("[data-city]").textContent = data.ciudad;
    // El puesto sale del puntaje; si empatan, gana el que tiene más opiniones.
    dishes = data.platos
      .sort((a, b) => b.review.puntaje - a.review.puntaje || b.review.cantidad - a.review.cantidad)
      .map((dish, index) => ({ ...dish, puesto: index + 1 }));
    render();
  } catch (error) {
    console.error(error);
    empty.textContent = loadErrorMessage();
  }
}

// El buscador de abajo y el del navbar comparten el mismo texto.
function search(event) {
  query = event.target.value;
  heroInput.value = query;
  navInput.value = query;
  render();
  // Si la lista estaba muy abajo, vuelve al primer resultado.
  screenEl.scrollTop = Math.min(screenEl.scrollTop, DOCK_DISTANCE);
}

// El fade sigue al scroll: primero se va el de abajo, después aparece el del navbar.
function dockSearch() {
  const progress = Math.min(Math.max(screenEl.scrollTop / DOCK_DISTANCE, 0), 1);
  device.style.setProperty("--dock", progress);

  const docked = progress > 0.5;
  if (navSearch.inert !== docked) return;
  const hadFocus = document.activeElement === (docked ? heroInput : navInput);
  navSearch.inert = !docked;
  heroSearch.inert = docked;
  if (hadFocus) (docked ? navInput : heroInput).focus({ preventScroll: true });
}

for (const [form, input] of [[heroSearch, heroInput], [navSearch, navInput]]) {
  input.addEventListener("input", search);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    input.blur();
  });
}
screenEl.addEventListener("scroll", dockSearch, { passive: true });
dockSearch();
load();
