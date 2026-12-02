// EN: Run the local web workbench. ES: Ejecuta la mesa de trabajo local.
// Docs: web/README.md. Catalog: docs/doc-ownership.yaml.
import { analyzeTickets, chooseTheme, normalizeBackUrl, normalizeTipUrl } from "./audit.mjs";
import { backUrl, themeKey, tipUrl } from "./settings.mjs";

const copy = {
  en: {
    tab: "Housekeeping · Ticket review",
    title: "Tidy up your ticket backlog.",
    intro: "Find overlapping work, broken links and dependency loops before you file another ticket.",
    input: "Ticket export", format: "Paste a JSON array with an ID and title per ticket, or open a local JSON file.",
    json: "Ticket JSON", check: "Review tickets", sample: "Try an example", open: "Open JSON",
    results: "Findings", download: "Export findings", tip: "Leave a tip", back: "Back to the site",
    empty: "Run a review to see suggested actions here.",
    privacy: "The review runs in your browser. Housekeeping does not upload your ticket data.",
    clean: "No findings in the supplied tickets.", count: "Findings. Review each suggestion before acting.",
    shown: "Showing the first 200. Download the report to review the remainder.",
    invalid: "Enter a valid JSON array with up to 500 tickets. Each ticket needs a string ID and title.",
    row: "Check this row for a missing ID, title or invalid relationship:",
    size: "Open or paste a JSON export smaller than 2 MB.",
    cannotOpen: "The file could not be opened. Try again or paste its JSON.",
    "duplicate": "Possible duplicate. Compare acceptance and choose one canonical record.",
    "duplicate-id": "ID collision. Resolve the identity before trusting dependencies.",
    "missing-target": "Reference missing from this export. Confirm whether the tracker has an external record.",
    "self-link": "Self-reference. Check the direction and intent of the link.",
    "dependency-cycle": "Circular prerequisite. Identify the work that can happen first.",
    "overlap": "Possible overlap. Compare outcomes before linking, amending or splitting.",
    "overlap-limit": "Other overlap suggestions omitted. Narrow the input if you need more.",
  },
  es: {
    tab: "Housekeeping · Revisión de tickets",
    title: "Ordena tus tickets pendientes.",
    intro: "Detecta trabajo repetido, enlaces rotos y ciclos de dependencias antes de crear otro ticket.",
    input: "Exportación de tickets", format: "Pega un arreglo JSON con ID y título por ticket, o abre un archivo JSON local.",
    json: "JSON de tickets", check: "Revisar tickets", sample: "Probar un ejemplo", open: "Abrir JSON",
    results: "Hallazgos", download: "Exportar hallazgos", tip: "Dejar una propina", back: "Volver al sitio",
    empty: "Ejecuta una revisión para ver sugerencias aquí.",
    privacy: "La revisión se ejecuta en tu navegador. Housekeeping no carga tus tickets en un servidor.",
    clean: "No se detectaron hallazgos en los tickets proporcionados.", count: "Hallazgos. Revisa las sugerencias antes de actuar.",
    shown: "Se muestran los primeros 200. Descarga el informe para ver el resto.",
    invalid: "Introduce un arreglo JSON válido de hasta 500 tickets con ID y título de texto.",
    row: "Revisa si falta ID o título, o si hay enlaces no válidos en la fila:",
    size: "Abre o pega una exportación JSON de menos de 2 MB.",
    cannotOpen: "No se pudo abrir el archivo. Vuelve a intentarlo o pega su JSON.",
    "duplicate": "Posible duplicado. Compara la aceptación y elige un registro de referencia.",
    "duplicate-id": "ID repetido. Aclara la identidad antes de usar dependencias.",
    "missing-target": "Falta la referencia. Comprueba si el gestor tiene un registro externo.",
    "self-link": "Referencia a sí mismo. Comprueba dirección y propósito.",
    "dependency-cycle": "Dependencia circular. Identifica qué trabajo puede empezar primero.",
    "overlap": "Posible solapamiento. Compara resultados antes de enlazar, ampliar o dividir.",
    "overlap-limit": "Se omitieron otras sugerencias. Reduce la entrada para revisar más.",
  },
};

const sample = [
  { id: "sample-a", title: "Install the workspace", outcome: "The setup guide runs", depends_on: ["sample-b"] },
  { id: "sample-b", title: "Check the starter", outcome: "Tests pass", depends_on: ["sample-a"] },
  { id: "sample-c", title: "Install the workspace", outcome: "The setup guide runs", related: ["sample-d"] },
];
const source = document.querySelector("#source");
const status = document.querySelector("#result-status");
const result = document.querySelector("#findings");
const trigger = document.querySelector("#language");
const file = document.querySelector("#file");
const download = document.querySelector("#download");
const tip = document.querySelector("#tip");
const back = document.querySelector("#back");
const safeLink = normalizeTipUrl(tipUrl);
if (safeLink) {
  tip.href = safeLink;
  tip.hidden = false;
}

// EN: Follow the host site's saved light/dark choice and show the way back, only when settings.mjs names them.
// ES: Sigue la elección claro/oscuro del sitio anfitrión y muestra el regreso, solo si settings.mjs los indica.
const savedTheme = chooseTheme(themeKey, key => localStorage.getItem(key));
if (savedTheme) document.documentElement.dataset.theme = savedTheme;
const backLink = normalizeBackUrl(backUrl);
if (backLink) {
  back.href = backLink;
  back.hidden = false;
}

const limit = 2_000_000;
let language = "en";
let state = { key: "empty", findings: null };

/** EN: Render current results and interface text. ES: Renderiza resultados y texto de interfaz. */
function render() {
  const terms = copy[language];
  document.documentElement.lang = language;
  document.title = terms.tab;
  document.querySelectorAll("[data-copy]").forEach(node => {
    node.textContent = terms[node.dataset.copy];
  });
  trigger.textContent = language === "en" ? "Español" : "English";
  trigger.lang = language === "en" ? "es" : "en";
  result.replaceChildren();
  download.hidden = !state.findings?.length;
  status.textContent = state.key === "count"
    ? `${state.findings.length} · ${terms.count}${state.findings.length > 200 ? " " + terms.shown : ""}`
    : terms[state.key] + (state.row ? " " + state.row : "");
  for (const finding of state.findings?.slice(0, 200) ?? []) {
    const item = document.createElement("li");
    const details = document.createElement("span");
    item.textContent = terms[finding.kind];
    details.textContent = finding.ids.join(" / ") || String(finding.count ?? "");
    item.append(details);
    result.append(item);
  }
}

/** EN: Review the input and show an actionable error. ES: Revisa la entrada y muestra un error con acción. */
function review() {
  if (new Blob([source.value]).size > limit) {
    state = { key: "size" };
  } else {
    try {
      const findings = analyzeTickets(JSON.parse(source.value));
      state = { key: findings.length ? "count" : "clean", findings };
    } catch (error) {
      state = error instanceof TypeError ? { key: "row", row: error.message } : { key: "invalid" };
    }
  }
  render();
}

trigger.addEventListener("click", () => {
  language = language === "en" ? "es" : "en";
  render();
});
document.querySelector("#check").addEventListener("click", review);
document.querySelector("#sample").addEventListener("click", () => {
  source.value = JSON.stringify(sample, null, 2);
  review();
});
document.querySelector("#open").addEventListener("click", () => file.click());
file.addEventListener("change", async () => {
  if (!file.files.length) return;
  try {
    const chosen = file.files[0];
    if (chosen.size > limit) {
      state = { key: "size" };
      render();
    } else {
      source.value = await chosen.text();
      review();
    }
  } catch {
    state = { key: "cannotOpen" };
    render();
  } finally {
    file.value = "";
  }
});
source.addEventListener("input", () => {
  state = { key: "empty" };
  render();
});
download.addEventListener("click", () => {
  if (!state.findings?.length) return;
  const url = URL.createObjectURL(new Blob([
    JSON.stringify({ schema_version: 1, findings: state.findings }, null, 2),
  ], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "housekeeping-findings.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
render();
