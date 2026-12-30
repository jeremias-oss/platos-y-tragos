// Lo que comparten el ranking (app.js), cada plato (plato.js) y el formulario (agregar.js).

// Ignora mayúsculas y acentos.
const normalize = (text) =>
  text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();

function el(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function icon(src) {
  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  return img;
}

// Provisorio, hasta tener una base de datos: las reseñas nuevas quedan en este navegador.
const STORAGE_KEY = "resenas";

function savedReviews() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
}

// Si la reseña ya estaba guardada, la reemplaza. Tira un error si no hay espacio.
function saveReview(review) {
  const others = savedReviews().filter((item) => item.id !== review.id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...others, review]));
}

// Un plato es la combinación de nombre y lugar.
const sameDish = (dish, name, place) =>
  normalize(dish.plato) === normalize(name) && normalize(dish.lugar.nombre) === normalize(place);

// Suma cada reseña guardada a su plato; si el plato no existe, lo crea.
function addSavedReviews(data) {
  for (const saved of savedReviews()) {
    let dish = data.platos.find((item) => sameDish(item, saved.plato, saved.lugar));
    if (!dish) {
      const known = data.platos.find((item) => normalize(item.lugar.nombre) === normalize(saved.lugar));
      dish = {
        id: saved.id,
        plato: saved.plato,
        foto: saved.foto,
        lugar: known ? known.lugar : { nombre: saved.lugar },
        review: { puntaje: 0, cantidad: 0, comentarios: [] },
      };
      data.platos.push(dish);
    }
    const { review } = dish;
    review.puntaje = (review.puntaje * review.cantidad + saved.puntaje) / (review.cantidad + 1);
    review.cantidad += 1;
    review.comentarios.unshift({ autor: "Vos", puntaje: saved.puntaje, foto: saved.foto, texto: saved.texto });
  }
  return data;
}

async function fetchData() {
  const response = await fetch("data/platos.json");
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return addSavedReviews(await response.json());
}

function loadErrorMessage() {
  return location.protocol === "file:"
    ? "Para ver los platos, abrí el proyecto con un servidor local (por ejemplo, Live Server)."
    : "No pudimos cargar los platos.";
}

// Safari en iOS solo aplica :active si hay un listener táctil.
for (const button of document.querySelectorAll(".add, .button")) {
  button.addEventListener("touchstart", () => {}, { passive: true });
}
