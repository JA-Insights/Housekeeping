/*
 * EN: Offline search over trusted, versioned lesson records in browser or Node.
 * ES: Búsqueda sin conexión de lecciones confiables y versionadas en navegador o Node.
 * Docs: README.md#module-contract; Catalog: ../docs/doc-ownership.yaml
 */
const AUDIENCES = new Set(['public', 'internal', 'restricted']);
const LOCALES = new Set(['en', 'es']);
const SLUG = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/;
const STOP_WORDS = new Set((
  'a an and are can did do does for from go how i in is it my of on or that the this to was where which who why with you ' +
  'al aqui como con cual de del donde el en es esta estan la las lo los me mi o para por puedo que se su un una y'
).split(' '));

// EN: Default aliases, written for the Housekeeping lessons; a host passes its own through the concepts option.
// ES: Alias predeterminados de las lecciones de Housekeeping; cada aplicación aporta los suyos con la opción concepts.
const DEFAULT_CONCEPTS = {
  'data-location': ['actual dataset', 'actual datasets', 'real data', 'external data', 'outside data', 'datos reales', 'datos externos', 'ubicacion de datos'],
  'source-authority': ['which doc wins', 'source of truth', 'owning document', 'doc owner', 'fuente de referencia', 'documento responsable', 'que documento manda'],
  'history-event': ['ticket history', 'issue history', 'work log', 'who changed', 'audit trail', 'historial de tickets', 'historial de cambios', 'quien cambio'],
  'test-first': ['regression test', 'regression tests', 'test first', 'reproduce before fixing', 'prueba de regresion', 'pruebas de regresion', 'probar antes de cambiar'],
  'workspace-setup': ['fresh checkout', 'clean clone', 'from scratch', 'first install', 'clon limpio', 'desde cero', 'instalacion inicial'],
  rollback: ['undo a move', 'roll back', 'recover old version', 'revert', 'rollback', 'deshacer un traslado', 'revertir', 'recuperar version anterior'],
};

/**
 * EN: Turn one text string into a set of lexical tokens plus the concepts whose alias phrases it contains.
 * ES: Convierte un texto en términos y en los conceptos cuyas frases alias contiene.
 * Docs: README.md#module-contract; Catalog: ../docs/doc-ownership.yaml
 */
function tokenize(text, concepts) {
  const words = text.normalize('NFD').replace(/\p{Mark}/gu, '').toLowerCase().match(/[\p{Letter}\p{Number}]+/gu) ?? [];
  const tokens = new Set(words.filter((word) => word.length > 1 && !STOP_WORDS.has(word)));
  const phrase = ` ${words.join(' ')} `;

  // EN: Match complete phrases so an alias cannot trigger inside an unrelated word.
  // ES: Busca frases completas para evitar coincidencias dentro de otras palabras.
  for (const [concept, aliases] of Object.entries(concepts)) {
    if (aliases.some((alias) => phrase.includes(` ${alias} `))) {
      tokens.add(`@${concept}`);
    }
  }
  return tokens;
}

/**
 * EN: Check a concept table (slug key to an array of nonempty alias phrases). Raise TypeError when invalid.
 * ES: Comprueba una tabla de conceptos (clave slug y lista de frases alias no vacías). Genera TypeError si es inválida.
 * Docs: README.md#module-contract; Catalog: ../docs/doc-ownership.yaml
 */
function requireConcepts(concepts) {
  if (concepts === null || typeof concepts !== 'object' || Array.isArray(concepts)) {
    throw new TypeError('concepts must be an object of alias arrays.');
  }
  for (const [key, aliases] of Object.entries(concepts)) {
    if (!SLUG.test(key) || !Array.isArray(aliases) || aliases.some((alias) => typeof alias !== 'string' || !alias.trim())) {
      throw new TypeError('Each concept needs a slug key and an array of nonempty alias phrases.');
    }
  }
}

/**
 * EN: Accept only nonempty strings. Invalid values raise TypeError.
 * ES: Acepta solo texto no vacío. Los datos inválidos generan TypeError.
 * Docs: README.md#module-contract; Catalog: ../docs/doc-ownership.yaml
 */
function requireText(value, field) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new TypeError(`Lesson ${field} must be a nonempty string.`);
  }
}

/**
 * EN: Validate and copy a citation object. Return label, href and revision. Raise TypeError for unsafe links.
 * ES: Valida y copia una fuente. Devuelve etiqueta, enlace y revisión. Genera TypeError si el enlace es inseguro.
 * Docs: README.md#module-contract; Catalog: ../docs/doc-ownership.yaml
 */
function copyCitation(citation) {
  const { label, href, revision } = citation ?? {};
  requireText(label, 'citation.label');
  requireText(href, 'citation.href');
  requireText(revision, 'citation.revision');

  // EN: Backslashes, controls and protocol-relative paths could bypass a host's link expectations.
  // ES: Barras inversas, controles y rutas relativas al protocolo pueden eludir los límites de los enlaces.
  if (/[\\\p{White_Space}\u0000-\u001f\u007f]/u.test(href)) {
    throw new TypeError('Lesson citation.href must not contain escapes or whitespace.');
  }
  const relative = href.startsWith('/') && !/^\/(?:\/|%2f|%5c)/i.test(href);
  if (!relative) {
    if (!href.startsWith('https://') || href.startsWith('https:///')) {
      throw new TypeError('Lesson citation.href must be root-relative or an HTTPS URL.');
    }
    const link = new URL(href);
    if (link.username || link.password) {
      throw new TypeError('Lesson citation.href must not contain credentials.');
    }
  }
  return { label, href, revision };
}

/**
 * EN: Validate and index one authorized, published lesson. Return a copy and weighted tokens or raise TypeError.
 * ES: Valida e indexa una lección publicada y autorizada. Devuelve una copia y sus términos o genera TypeError.
 * Docs: README.md#module-contract; Catalog: ../docs/doc-ownership.yaml
 */
function indexLesson(lesson, concepts) {
  const { id, locale, topic, audience, title, summary, keywords = [] } = lesson;
  if (typeof id !== 'string' || !SLUG.test(id) || typeof topic !== 'string' || !SLUG.test(topic) || !LOCALES.has(locale)) {
    throw new TypeError('Lesson id and topic must be slugs and locale must be en or es.');
  }
  requireText(title, 'title');
  requireText(summary, 'summary');
  if (!Array.isArray(keywords) || keywords.some((word) => typeof word !== 'string')) {
    throw new TypeError('Lesson keywords must be an array of strings.');
  }
  const weights = new Map();
  // EN: Let the strongest field win so repeated words cannot inflate relevance.
  // ES: Usa el campo más fuerte para que las palabras repetidas no inflen la relevancia.
  for (const [field, weight] of [[summary, 1], [keywords.join(' '), 2], [title, 3]]) {
    for (const token of tokenize(field, concepts)) {
      weights.set(token, weight);
    }
  }
  const record = { id, locale, topic, audience, title, summary, citation: copyCitation(lesson.citation) };
  return { record, weights };
}

/**
 * EN: Score one indexed lesson against query tokens. Return 0 when the evidence is too weak.
 * ES: Puntúa una lección frente a los términos de consulta. Devuelve 0 si hay poca evidencia.
 * Docs: README.md#module-contract; Catalog: ../docs/doc-ownership.yaml
 */
function scoreLesson({ weights }, terms) {
  let score = 0;
  let lexicalMatches = 0;
  let conceptMatch = false;
  for (const term of terms) {
    const weight = weights.get(term);
    if (weight === undefined) {
      continue;
    }
    if (term.startsWith('@')) {
      conceptMatch = true;
      score += weight * 4;
    } else {
      lexicalMatches += 1;
      score += weight;
    }
  }
  // EN: Require a concept or two shared words to avoid accidental answers to vague terms.
  // ES: Exige un concepto o dos palabras comunes para evitar respuestas por coincidencia casual.
  return conceptMatch || lexicalMatches >= 2 ? score : 0;
}

/**
 * EN: Copy a lesson result and its citation for caller-owned rendering.
 * ES: Copia el resultado y su fuente para que el consumidor pueda mostrarlos.
 * Docs: README.md#module-contract; Catalog: ../docs/doc-ownership.yaml
 */
function copyResult({ record }) {
  return { ...record, citation: { ...record.citation } };
}

/**
 * EN: Build a read-only searcher from a lesson array and a trusted audience array.
 * EN: search accepts a string plus locale, topic and limit, returning matches or a clarification reason.
 * EN: Option concepts replaces the built-in alias phrases ({} disables them).
 * EN: Invalid arguments or duplicate authorized IDs within a locale raise TypeError.
 * ES: Crea un buscador de solo lectura con lecciones y audiencias aportadas por un consumidor confiable.
 * ES: search recibe texto, idioma, tema y límite, y devuelve resultados o un motivo para pedir aclaración.
 * ES: La opción concepts reemplaza los alias integrados ({} los desactiva).
 * ES: Los argumentos inválidos o los ID autorizados duplicados por idioma generan TypeError.
 * Docs: README.md#module-contract; Catalog: ../docs/doc-ownership.yaml
 */
export function createLessonSearcher(lessons, { allowedAudiences = ['public'], concepts = DEFAULT_CONCEPTS } = {}) {
  if (!Array.isArray(lessons) || !Array.isArray(allowedAudiences) || allowedAudiences.some((audience) => !AUDIENCES.has(audience))) {
    throw new TypeError('Provide a lesson array and recognized allowed audiences.');
  }
  requireConcepts(concepts);
  const allowed = new Set(allowedAudiences);
  const entries = [];
  const indexedIds = new Set();

  // EN: Filter before validation, indexing and ranking so private entries never affect public output.
  // ES: Filtra antes de validar, indexar y puntuar para que los registros privados no afecten la salida pública.
  for (const lesson of lessons) {
    if (!allowed.has(lesson?.audience) || lesson.state !== 'published') {
      continue;
    }
    const entry = indexLesson(lesson, concepts);
    const identity = `${entry.record.locale}:${entry.record.id}`;
    if (indexedIds.has(identity)) {
      throw new TypeError('Lesson IDs must be unique within each locale.');
    }
    indexedIds.add(identity);
    entries.push(entry);
  }

  /**
   * EN: Search the visible catalog. Return a status object or raise TypeError for invalid search options.
   * ES: Consulta el catálogo visible. Devuelve un estado o genera TypeError si las opciones no son válidas.
   * Docs: README.md#module-contract; Catalog: ../docs/doc-ownership.yaml
   */
  function search(query, { locale = 'en', topic, limit = 5 } = {}) {
    if (typeof query !== 'string' || !LOCALES.has(locale) || (topic !== undefined && (typeof topic !== 'string' || !SLUG.test(topic))) ||
        !Number.isSafeInteger(limit) || limit < 1 || limit > 20) {
      throw new TypeError('Provide a search string, a recognized locale, an optional topic slug and a limit of 1–20.');
    }
    const normalizedQuery = query.trim().toLowerCase();
    const byLocale = entries.filter(({ record }) => record.locale === locale);
    const candidates = byLocale.filter(({ record }) => topic === undefined || record.topic === topic);
    const exact = byLocale.find(({ record }) => record.id === normalizedQuery);
    if (exact && candidates.includes(exact)) {
      return { status: 'match', results: [copyResult(exact)] };
    }
    if (exact) {
      // EN: A known ID excluded by a topic filter must not fall through to approximate matches.
      // ES: Un ID conocido que no pertenece al tema no debe producir coincidencias aproximadas.
      return { status: 'clarify', reason: 'no-match', results: [] };
    }

    const terms = tokenize(normalizedQuery, concepts);
    if (terms.size === 0) {
      return { status: 'clarify', reason: 'empty-query', results: [] };
    }
    const ranked = candidates.map((entry) => ({ entry, score: scoreLesson(entry, terms) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score || (a.entry.record.id < b.entry.record.id ? -1 : 1));
    if (ranked.length === 0) {
      return { status: 'clarify', reason: 'no-match', results: [] };
    }
    if (ranked.length > 1 && ranked[0].score === ranked[1].score) {
      return { status: 'clarify', reason: 'ambiguous', results: [] };
    }
    return { status: 'match', results: ranked.slice(0, limit).map(({ entry }) => copyResult(entry)) };
  }

  return { search };
}
