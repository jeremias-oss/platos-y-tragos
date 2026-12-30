# Platos y tragos

Ranking de platos y tragos de General Roca, pensado primero para celular. Este archivo resume lo charlado hasta el 29/12/2026 para poder seguir desde otra compu.

## Cómo trabajar

- Responder en español rioplatense, corto y sin informes largos.
- Es un MVP para probar; se pule después.
- HTML, CSS y JS sin frameworks ni build. Hace falta un servidor local (Live Preview en VS Code): con `file://` no cargan los platos.
- Se trabaja desde dos compus: `git pull` antes de empezar, y commit y push cuando el usuario pida subir los cambios.
- El repo es público: no subir claves ni datos personales.

## Archivos

- `index.html` + `app.js`: ranking y búsqueda (`?q=`).
- `plato.html` + `plato.js`: página de un plato (`?id=`). El plato 1 tiene cuatro reseñas inventadas para probar.
- `agregar.html` + `agregar.js`: flujo para agregar una reseña: plato, lugar, calificación, gracias. Si el plato ya existe, saltea el lugar.
- `comun.js`: lo compartido; se carga antes que el script de cada página.
- `data/platos.json`: datos de ejemplo.
- `flow/`: mapa del flujo con capturas. Se generó con un script que no está en el repo.
- `figma-plugin/`: plugin opcional que cambia las fuentes de reemplazo por Decoy y Gelica. No se probó en Figma real.

Las reseñas nuevas se guardan en `localStorage` (clave `resenas`): solo se ven en ese navegador y en esa dirección.

## Diseño

- Títulos en Decoy, números del ranking en Gelica (las dos por Adobe Fonts), texto y botones en Roboto.
- 20px entre elementos vecinos (`--gap`).
- Campos de una línea todos iguales: 60px de alto, puntas redondas. El buscador de la barra superior mide 40px.
- Botones: Roboto 16px, 156 × 48px, todos iguales. Dos juntos ocupan el ancho de un campo.

## Figma

- El usuario retoca el mapa "Flow del MVP" (nodo `174:2`, en "Page 1") y pide "aplicalo"; ahí se lee y se pasa al código. Pedirle el enlace del archivo.
- El conector de Figma no puede cargar Decoy ni Gelica. Usa reemplazos, que no son cambios de diseño: Caprasimo = Decoy Bold y Gelica; Fraunces SemiBold = Decoy Regular; Tinos = reemplazo automático.
- El otro "Flow del MVP" (`170:3`) parece una copia del usuario: no tocarlo. La página "Flow MVP" está desactualizada.

## Pendiente

- Sumar a los datos las reseñas que el usuario cargó probando, si todavía no están.
- Propuesto, sin respuesta: en "¿Dónde?", mostrar la sugerencia como lista pegada al campo, porque hoy parece otro campo.
- Ranking: un plato nuevo con una sola reseña de 5 estrellas queda primero.
- Más adelante: base de datos compartida (se habló de Supabase), publicar la página, datos reales, login y menú.
- Después del MVP: fotos recortadas por delante del título, estilo Apple.
