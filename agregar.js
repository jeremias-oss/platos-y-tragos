const steps = Object.fromEntries(
  [...document.querySelectorAll(".step")].map((node) => [node.dataset.step, node]));
const screenEl = document.querySelector(".screen");
const dishInput = document.querySelector("[name=plato]");
const placeInput = document.querySelector("[name=lugar]");
const textInput = document.querySelector("[name=texto]");
const fileInput = document.querySelector(".upload__input");
const starsEl = document.querySelector(".rate .rate__stars");
const resultEl = document.querySelector("[data-result]");

const MAX_PHOTO = 900;

const reviewId = `r${Date.now()}`;
let dishes = [];
let photo = null;
let photoLoading = null;
// Plato elegido de las sugerencias: ya tiene lugar, así que se saltea ese paso.
let chosen = null;

const place = () => (chosen ? chosen.lugar.nombre : placeInput.value.trim());
const score = () => Number(document.querySelector("[name=puntaje]:checked")?.value ?? 0);

function showError(step, message) {
  steps[step].querySelector(".step__error").textContent = message;
}

function show(step) {
  // Al recargar se pierde lo escrito: vuelve al principio.
  if (step !== "plato" && !dishInput.value.trim()) step = "plato";
  for (const [name, node] of Object.entries(steps)) node.hidden = name !== step;
  for (const node of document.querySelectorAll("[data-dish]")) node.textContent = dishInput.value.trim();
  for (const node of document.querySelectorAll("[data-place]")) node.textContent = place();
  screenEl.scrollTop = 0;
  steps[step].focus({ preventScroll: true });
}

// Cada paso entra en el historial, así el "atrás" del celular no borra lo cargado.
function go(step) {
  history.pushState({ step }, "");
  show(step);
}

function suggest(input, getOptions, onPick) {
  const list = input.parentElement.querySelector(".suggestions");
  input.addEventListener("input", () => {
    const text = normalize(input.value);
    const options = text ? getOptions().filter((option) => normalize(option.name).includes(text)) : [];
    list.replaceChildren(...options.slice(0, 4).map((option) => {
      const item = el("li", "suggestions__item");
      const button = el("button", "suggestions__button");
      button.type = "button";
      button.append(el("span", "suggestions__name", option.name));
      if (option.detail) button.append(el("span", "suggestions__detail", option.detail));
      button.addEventListener("click", () => {
        input.value = option.name;
        list.replaceChildren();
        onPick(option);
      });
      item.append(button);
      return item;
    }));
  });
}

async function readPhoto(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_PHOTO / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.8);
}

async function loadPhoto(file) {
  showError("plato", "");
  try {
    photo = await readPhoto(file);
    const preview = document.querySelector(".upload__preview");
    preview.src = photo;
    preview.hidden = false;
    document.querySelector(".upload__edit").hidden = false;
  } catch (error) {
    console.error(error);
    showError("plato", "No pudimos abrir esa foto. Probá con otra.");
  }
}

for (let value = 1; value <= 5; value++) {
  const label = el("label", "rate__star");
  const input = document.createElement("input");
  input.type = "radio";
  input.name = "puntaje";
  input.value = value;
  input.setAttribute("aria-label", value === 1 ? "1 estrella" : `${value} estrellas`);
  label.append(input);
  starsEl.append(label);
}

suggest(dishInput,
  () => dishes.map((dish) => ({ name: dish.plato, detail: dish.lugar.nombre, dish })),
  (option) => { chosen = option.dish; });
suggest(placeInput,
  () => [...new Set(dishes.map((dish) => dish.lugar.nombre))].map((name) => ({ name })),
  () => {});

dishInput.addEventListener("input", () => { chosen = null; });
fileInput.addEventListener("change", () => {
  if (fileInput.files[0]) photoLoading = loadPhoto(fileInput.files[0]);
});

// Al corregir algo, se borra el aviso de ese paso.
for (const step of ["plato", "lugar", "calificar"]) {
  steps[step].addEventListener("input", () => showError(step, ""));
}

steps.plato.addEventListener("submit", (event) => {
  event.preventDefault();
  const ok = dishInput.value.trim() !== "";
  showError("plato", ok ? "" : "Contanos qué comiste o tomaste.");
  if (ok) go(chosen ? "calificar" : "lugar");
  else dishInput.focus();
});

steps.lugar.addEventListener("submit", (event) => {
  event.preventDefault();
  const ok = placeInput.value.trim() !== "";
  showError("lugar", ok ? "" : "Contanos dónde fue.");
  if (ok) go("calificar");
  else placeInput.focus();
});

steps.calificar.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!score()) return showError("calificar", "Elegí cuántas estrellas le ponés.");
  showError("calificar", "");
  await photoLoading;

  try {
    saveReview({
      id: reviewId,
      plato: dishInput.value.trim(),
      lugar: place(),
      foto: photo,
      puntaje: score(),
      texto: textInput.value.trim(),
    });
  } catch (error) {
    console.error(error);
    return showError("calificar", "No pudimos guardar la reseña: no queda espacio en este navegador.");
  }

  // Si el plato no existía, se crea con el id de esta reseña.
  const existing = dishes.find((dish) => sameDish(dish, dishInput.value, place()));
  document.querySelector("[data-link]").href = `plato.html?id=${existing ? existing.id : reviewId}`;
  resultEl.setAttribute("aria-label", `${score()} de 5 estrellas`);
  resultEl.replaceChildren(...[1, 2, 3, 4, 5].map((value) =>
    el("span", `rate__star${value <= score() ? " rate__star--full" : ""}`)));
  go("gracias");
});

for (const button of document.querySelectorAll("[data-back]")) {
  button.addEventListener("click", () => history.back());
}
document.querySelector("[data-edit]").addEventListener("click", () => go("plato"));
window.addEventListener("popstate", (event) => show(event.state?.step ?? "plato"));

async function load() {
  try {
    dishes = (await fetchData()).platos;
    const id = new URLSearchParams(location.search).get("id");
    const dish = dishes.find((item) => String(item.id) === id);
    if (dish && !dishInput.value) {
      chosen = dish;
      dishInput.value = dish.plato;
    }
  } catch (error) {
    // Sin la lista no hay sugerencias, pero se puede cargar igual.
    console.error(error);
  }
}

history.replaceState({ step: "plato" }, "");
load();
