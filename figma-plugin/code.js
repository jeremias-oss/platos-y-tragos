// Cambia las fuentes provisorias del mapa por las de la app, solo en la página abierta.
const REPLACEMENTS = [
  { family: "Tinos", style: "Bold" },
  { family: "Tinos", style: "Regular" },
  { family: "Caprasimo", style: "Regular" },
  { family: "Fraunces", style: "SemiBold" },
];
const isReplacement = (font) =>
  REPLACEMENTS.some((item) => item.family === font.family && item.style === font.style);
const isBold = (font) => font.family === "Caprasimo" || font.style === "Bold";
const DECOY_BOLD = { family: "Decoy", style: "Bold" };
const DECOY_REGULAR = { family: "Decoy", style: "Regular" };
const GELICA_BOLD = { family: "Gelica", style: "Bold" };

function target(segment) {
  if (!isBold(segment.fontName) || segment.characters === "+") return DECOY_REGULAR;
  // Los números del ranking van en Gelica.
  return /^\d+$/.test(segment.characters.trim()) ? GELICA_BOLD : DECOY_BOLD;
}

async function run() {
  await Promise.all([
    ...[...REPLACEMENTS, DECOY_BOLD, DECOY_REGULAR, GELICA_BOLD].map((font) => figma.loadFontAsync(font)),
  ]);

  let count = 0;
  for (const node of figma.currentPage.findAllWithCriteria({ types: ["TEXT"] })) {
    for (const segment of node.getStyledTextSegments(["fontName"])) {
      if (!isReplacement(segment.fontName)) continue;
      node.setRangeFontName(segment.start, segment.end, target(segment));
      count += 1;
    }
  }
  return count
    ? `Listo: ${count} textos con las fuentes de la app.`
    : "No hay fuentes provisorias en esta página.";
}

run()
  .then((message) => figma.closePlugin(message))
  .catch((error) => figma.closePlugin(`No se pudo: ${error.message || error}`));
