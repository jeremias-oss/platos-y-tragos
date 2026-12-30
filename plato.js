const nameEl = document.querySelector(".dish__name");
const photoEl = document.querySelector(".dish__photo");
const reviewsEl = document.querySelector(".reviews");
const empty = document.querySelector(".empty");

function stars(score) {
  const row = el("div", "review__stars");
  row.setAttribute("role", "img");
  row.setAttribute("aria-label", `${score.toLocaleString("es-AR")} de 5 estrellas`);
  for (let i = 1; i <= 5; i++) {
    row.append(icon(`assets/img/star-${i <= Math.round(score) ? "full" : "empty"}.svg`));
  }
  return row;
}

function reviewItem(review, place) {
  const item = el("li", "review");
  const head = el("div", "review__head");
  const info = el("div", "review__info");
  info.append(el("h2", "review__author", review.autor), el("p", "review__place", place), stars(review.puntaje));
  // Sin foto queda el cuadrado gris.
  const photo = el("div", "review__photo");
  if (review.foto) photo.append(icon(review.foto));
  head.append(photo, info);
  item.append(head, el("p", "review__text", review.texto));
  return item;
}

function render(dish) {
  document.title = `${dish.plato} | Platos y tragos`;
  nameEl.textContent = dish.plato;
  // Desde acá, el "+" ya viene con este plato elegido.
  document.querySelector(".add").href = `agregar.html?id=${dish.id}`;
  if (dish.foto) {
    const photo = icon(dish.foto);
    photo.alt = dish.plato;
    photoEl.append(photo);
  }
  const reviews = dish.review.comentarios;
  reviewsEl.replaceChildren(...reviews.map((review) => reviewItem(review, dish.lugar.nombre)));
  empty.textContent = reviews.length ? "" : "Todavía no hay reseñas.";
}

function showError(message) {
  photoEl.hidden = true;
  empty.textContent = message;
}

async function load() {
  try {
    const data = await fetchData();
    const id = new URLSearchParams(location.search).get("id");
    const dish = data.platos.find((item) => String(item.id) === id);
    if (dish) render(dish);
    else showError("No encontramos ese plato o trago.");
  } catch (error) {
    console.error(error);
    showError(loadErrorMessage());
  }
}

load();
