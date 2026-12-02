// EN: Provide read-only ticket diagnostics. ES: Ofrece diagnósticos de tickets de solo lectura.
// Docs: web/README.md#input / Entrada. Catalog: docs/doc-ownership.yaml.

const COMMON = new Set(["the", "for", "and", "with", "this", "las", "los", "para", "una", "con"]);
const RELATIONSHIPS = ["depends_on", "blocks", "related"];

/** EN: Normalize text for comparisons. ES: Normaliza texto para comparaciones. */
function plain(text) {
  return text.normalize("NFKD").toLowerCase().replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

/** EN: Validate a row and copy supported fields. ES: Valida una fila y copia sus campos admitidos. */
function readTicket(row, index) {
  if (!row || typeof row.id !== "string" || !row.id.trim() || row.id.length > 120
      || typeof row.title !== "string" || !row.title.trim()
      || (row.outcome !== undefined && typeof row.outcome !== "string")) {
    throw new TypeError(String(index + 1));
  }
  const ticket = { id: row.id.trim(), title: plain(row.title), outcome: plain(row.outcome ?? "") };
  for (const key of RELATIONSHIPS) {
    const links = row[key] ?? [];
    if (!Array.isArray(links) || links.length > 100
        || links.some(link => typeof link !== "string" || !link.trim() || link.length > 120)) {
      throw new TypeError(String(index + 1));
    }
    ticket[key] = [...new Set(links.map(link => link.trim()))];
  }
  return ticket;
}

/** EN: Analyze a ticket array and return findings. ES: Examina una lista de tickets y devuelve hallazgos. */
export function analyzeTickets(rows) {
  if (!Array.isArray(rows) || rows.length > 500) throw new RangeError("input");
  const tickets = new Map();
  const findings = [];
  for (const [index, row] of rows.entries()) {
    const ticket = readTicket(row, index);
    if (tickets.has(ticket.id)) {
      if (!findings.some(finding => finding.kind === "duplicate-id" && finding.ids[0] === ticket.id)) {
        findings.push({ kind: "duplicate-id", ids: [ticket.id] });
      }
    } else {
      tickets.set(ticket.id, ticket);
    }
  }

  const graph = new Map([...tickets.keys()].map(id => [id, new Set()]));
  for (const ticket of tickets.values()) {
    for (const key of RELATIONSHIPS) {
      for (const target of ticket[key]) {
        if (target === ticket.id) findings.push({ kind: "self-link", field: key, ids: [ticket.id] });
        else if (!tickets.has(target)) findings.push({ kind: "missing-target", field: key, ids: [ticket.id, target] });
        else if (key === "depends_on") graph.get(ticket.id).add(target);
        else if (key === "blocks") graph.get(target).add(ticket.id);
      }
    }
  }

  const finished = new Set();
  const trail = [];
  const active = new Set();
  /** EN: Walk prerequisites and record back edges. ES: Recorre requisitos y registra aristas de retorno. */
  function visit(id) {
    if (finished.has(id)) return;
    active.add(id);
    trail.push(id);
    for (const next of graph.get(id)) {
      if (active.has(next)) findings.push({ kind: "dependency-cycle", ids: [...trail.slice(trail.indexOf(next)), next] });
      else visit(next);
    }
    trail.pop();
    active.delete(id);
    finished.add(id);
  }
  for (const id of graph.keys()) visit(id);

  const comparable = [...tickets.values()].map(ticket => ({
    ...ticket, terms: new Set(ticket.title.split(" ").filter(word => word.length > 2 && !COMMON.has(word))),
  }));
  const duplicateGroups = new Map();
  for (const ticket of comparable) {
    if (!ticket.title || !ticket.outcome) continue;
    const key = JSON.stringify([ticket.title, ticket.outcome]);
    if (!duplicateGroups.has(key)) duplicateGroups.set(key, []);
    duplicateGroups.get(key).push(ticket.id);
  }
  for (const ids of duplicateGroups.values()) {
    if (ids.length > 1) findings.push({ kind: "duplicate", ids });
  }
  let overlaps = 0;
  for (const [index, left] of comparable.entries()) {
    for (let rightIndex = index + 1; rightIndex < comparable.length; rightIndex += 1) {
      const right = comparable[rightIndex];
      const ids = [left.id, right.id];
      if (left.title && left.title === right.title && left.outcome && left.outcome === right.outcome) continue;
      const shared = [...left.terms].filter(word => right.terms.has(word)).length;
      const total = left.terms.size + right.terms.size - shared;
      if (shared >= 3 && shared / total >= 0.72) {
        overlaps += 1;
        if (overlaps <= 200) findings.push({ kind: "overlap", ids });
      }
    }
  }
  if (overlaps > 200) findings.push({ kind: "overlap-limit", ids: [], count: overlaps - 200 });
  return findings;
}

/** EN: Return a valid HTTPS tip URL or null. ES: Devuelve una URL HTTPS válida o null. */
export function normalizeTipUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

/**
 * EN: Return a same-site relative link or null. Behavior: accepts only a string that starts with "." or a letter and has no scheme and no "//"
 * or backslash and no control or whitespace character, so a host site can add a way back without the tool ever linking to another origin or running a script. Input: value (any).
 * Output: the string, or null. Errors: none.
 * ES: Devuelve un enlace relativo del mismo sitio o null. Comportamiento: solo acepta texto que empieza por "." o letra, sin esquema, "//" ni
 * barra invertida; el sitio anfitrion puede ofrecer un regreso sin que la herramienta enlace a otro origen ni ejecute un script.
 * Entrada: value (cualquiera). Salida: el texto o null. Errores: ninguno.
 * Docs: web/README.md#embedding-in-a-site; Catalog: docs/doc-ownership.yaml
 */
export function normalizeBackUrl(value) {
  // EN: Browsers drop tabs and newlines inside a URL, so any control or whitespace character is refused before the scheme test.
  // ES: Los navegadores ignoran tabuladores y saltos dentro de una URL; se rechaza todo caracter de control o espacio antes de revisar el esquema.
  if (typeof value !== "string" || /[\u0000- \u007f-\u009f]/.test(value) || !/^[.\w]/.test(value) || /^[a-z][a-z0-9+.-]*:/i.test(value)) return null;
  return value.includes("//") || value.includes("\\") ? null : value;
}

/**
 * EN: Read the host site's saved theme. Behavior: calls read(key) and returns "light" or "dark" only; any other value, an empty key or a
 * storage that throws (blocked or private mode) gives null, so the page falls back to the device setting. Input: key (string), read (function
 * from key to string or null). Output: "light", "dark" or null. Errors: none (they are caught).
 * ES: Lee el tema guardado por el sitio anfitrion. Comportamiento: llama a read(key) y devuelve solo "light" o "dark"; cualquier otro valor,
 * una clave vacia o un almacenamiento que falla da null y la pagina usa el ajuste del dispositivo. Entrada: key (texto), read (funcion de clave a
 * texto o null). Salida: "light", "dark" o null. Errores: ninguno (se capturan).
 * Docs: web/README.md#embedding-in-a-site; Catalog: docs/doc-ownership.yaml
 */
export function chooseTheme(key, read) {
  if (!key) return null;
  try {
    const value = read(key);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}
