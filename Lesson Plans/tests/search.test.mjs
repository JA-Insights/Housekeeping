/*
 * EN: Verified outcomes for the public lesson search contract.
 * ES: Resultados comprobables del contrato público de búsqueda de lecciones.
 * Docs: ../README.md#verification; Catalog: ../../docs/doc-ownership.yaml
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createLessonSearcher } from '../lesson-search.mjs';

const publicEnglish = {
  id: 'external-data',
  locale: 'en',
  topic: 'data',
  audience: 'public',
  state: 'published',
  title: 'Locate external data',
  summary: 'Use the configured data folder during setup.',
  keywords: ['working inputs'],
  citation: { label: 'Data setup', href: '/lessons/data#location', revision: 'v1' },
};
const publicSpanish = {
  ...publicEnglish,
  locale: 'es',
  title: 'Ubica los datos externos',
  summary: 'Usa la carpeta de datos configurada durante la instalación.',
  citation: { label: 'Configuración de datos', href: '/es/lecciones/datos#ubicacion', revision: 'v1' },
};
const internal = {
  ...publicEnglish,
  id: 'internal-reference',
  audience: 'internal',
  title: 'Hidden phrase',
  summary: 'An internal example.',
  citation: { label: 'Internal', href: '/lessons/internal', revision: 'v2' },
};
const draft = { ...publicEnglish, id: 'draft-reference', state: 'draft', title: 'Unfinished exercise' };
const lessons = [publicEnglish, publicSpanish, internal, draft];

// EN: Natural wording should resolve to cited English content.
// ES: Una pregunta cotidiana debe encontrar contenido en inglés con su fuente.
test('English paraphrase returns a source', () => {
  const result = createLessonSearcher(lessons).search('Where did my actual datasets go?');
  assert.equal(result.status, 'match');
  assert.equal(result.results[0].id, 'external-data');
  assert.deepEqual(result.results[0].citation, publicEnglish.citation);
});

// EN: Missing accents should preserve meaning and locale.
// ES: La ausencia de tildes debe conservar el significado y el idioma.
test('Spanish paraphrase and locale filtering work', () => {
  const result = createLessonSearcher(lessons).search('¿Donde estan los datos reales?', { locale: 'es' });
  assert.equal(result.status, 'match');
  assert.equal(result.results[0].locale, 'es');
  assert.equal(result.results[0].citation.href, publicSpanish.citation.href);
});

// EN: Internal matches must neither appear nor change the public result.
// ES: Las coincidencias internas no deben aparecer ni cambiar el resultado público.
test('audience filtering happens before ranking', () => {
  const privateCollision = { ...publicEnglish, id: 'internal-collision', audience: 'internal' };
  const query = 'external data';
  const baseline = createLessonSearcher([publicEnglish]).search(query);
  const withPrivate = createLessonSearcher([publicEnglish, privateCollision]).search(query);
  assert.deepEqual(withPrivate, baseline);
  assert.equal(createLessonSearcher(lessons).search('hidden phrase', { allowedAudiences: ['internal'] }).reason, 'no-match');
});

// EN: A trusted caller can opt in to an internal partition.
// ES: Un consumidor de confianza puede habilitar una partición interna.
test('private visibility comes from construction and drafts remain excluded', () => {
  const searcher = createLessonSearcher(lessons, { allowedAudiences: ['public', 'internal'] });
  assert.equal(searcher.search('hidden phrase').results[0].id, internal.id);
  assert.equal(searcher.search('draft-reference').reason, 'no-match');
  assert.equal(createLessonSearcher(lessons, { allowedAudiences: [] }).search('external-data').reason, 'no-match');
});

// EN: Wrong-topic results and foreign-language results are excluded.
// ES: Se excluyen resultados de otro tema o idioma.
test('topic and locale filters apply even to exact IDs', () => {
  const searcher = createLessonSearcher(lessons);
  assert.equal(searcher.search('external-data', { topic: 'operations' }).reason, 'no-match');
  assert.equal(searcher.search('external-data', { topic: 'data', locale: 'es' }).results[0].locale, 'es');
  assert.equal(createLessonSearcher([publicEnglish]).search('external-data', { locale: 'es' }).reason, 'no-match');
});

// EN: The caller can render useful clarification without guessing.
// ES: La aplicación puede pedir aclaración sin adivinar.
test('empty, unsupported and tied queries abstain', () => {
  const searcher = createLessonSearcher([publicEnglish, { ...publicEnglish, id: 'data-archive' }]);
  assert.equal(searcher.search('How do I?').reason, 'empty-query');
  assert.equal(searcher.search('tomorrow weather').reason, 'no-match');
  assert.equal(searcher.search('external data').reason, 'ambiguous');
  assert.deepEqual(searcher.search('external data').results, []);
});

// EN: Unsafe citation schemes fail before any candidate can be displayed.
// ES: Una fuente con un protocolo inseguro falla antes de mostrarse.
test('unsafe or incomplete citations and duplicate locale IDs are rejected', () => {
  for (const href of ['javascript:alert(1)', '/\\outer.example/path', '//outer.example/path', 'https://example.test@other.test/']) {
    const invalid = { ...publicEnglish, citation: { ...publicEnglish.citation, href } };
    assert.throws(() => createLessonSearcher([invalid]), TypeError);
  }
  assert.throws(() => createLessonSearcher([{ ...publicEnglish, citation: { ...publicEnglish.citation, revision: '' } }]), TypeError);
  assert.throws(() => createLessonSearcher([publicEnglish, { ...publicEnglish }]), TypeError);
});

// EN: A consumer must be able to mutate its response without altering the index.
// ES: El consumidor puede modificar su respuesta sin alterar el índice.
test('inputs are copied and ranked output is detached', () => {
  const original = { ...publicEnglish, citation: { ...publicEnglish.citation } };
  const searcher = createLessonSearcher([original]);
  original.citation.href = '/different-source';
  const first = searcher.search('external-data');
  first.results[0].citation.href = '/changed-output';
  assert.equal(searcher.search('external-data').results[0].citation.href, publicEnglish.citation.href);
});

// EN: A host must be able to replace the built-in phrase aliases so the module carries no one app's vocabulary.
// ES: Cada aplicación debe poder reemplazar los alias integrados para que el módulo no lleve vocabulario ajeno.
test('a host supplies its own concept aliases or none', () => {
  const none = createLessonSearcher(lessons, { concepts: {} });
  assert.equal(none.search('real data').status, 'clarify');
  const own = createLessonSearcher(lessons, { concepts: { 'data-folder': ['where the files live'] } });
  const own2 = { ...publicEnglish, keywords: ['where the files live'] };
  const result = createLessonSearcher([own2], { concepts: { 'data-folder': ['where the files live'] } }).search('Tell me where the files live');
  assert.equal(result.status, 'match');
  assert.equal(own.search('where the files live').status, 'clarify');
});

// EN: Bad alias tables are integration errors, not silent no-ops.
// ES: Una tabla de alias inválida es un error de integración, no se ignora.
test('invalid concept tables raise TypeError', () => {
  for (const bad of [null, [], { x: 'text' }, { x: [''] }, { 'Bad Key': ['a b'] }, { x: [3] }]) {
    assert.throws(() => createLessonSearcher(lessons, { concepts: bad }), TypeError, JSON.stringify(bad));
  }
});

// EN: Omitting the option keeps the documented default behavior.
// ES: Si se omite la opción, se conserva el comportamiento predeterminado documentado.
test('default aliases still apply when concepts is omitted', () => {
  assert.equal(createLessonSearcher(lessons).search('real data').status, 'match');
});
