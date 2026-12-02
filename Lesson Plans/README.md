# Lesson search handoff

A browser and Node ES module that finds lesson records using typed questions, exact IDs, and bilingual search terms. It returns passages supplied by the lesson catalog with citations. It uses no model, runtime dependency, hosted service, or workspace path.

## Module contract

Copy `lesson-search.mjs` into the target app and import its named export.

~~~javascript
import { createLessonSearcher } from './lesson-search.mjs';

const searcher = createLessonSearcher(authorizedLessons);
const result = searcher.search('¿Dónde están los datos reales?', {
  locale: 'es',
  topic: 'data',
  limit: 5,
});
~~~

Each record has `id`, `locale` (`en` or `es`), `topic`, `audience` (`public`, `internal` or `restricted`), `state`, `title`, `summary`, optional `keywords` (an array of strings), and `citation` with `label`, `href`, and `revision`. IDs and topics use lowercase ASCII letters, digits, dots and hyphens. A lesson can reuse its stable ID across translations. An ID is unique within each locale. Citations carry HTTPS or root-relative URLs, with no credentials or protocol-relative paths. Revision names the source version for the summary.

`createLessonSearcher` indexes published records in the authorized audience partition. Public is the default. An authenticated host can supply an explicit `allowedAudiences` list on construction. The host must establish access before giving the module any records. For a browser bundle, build and serve only the authorized partition. Records supplied to a browser can be inspected regardless of search behavior. Use public-safe fixtures for demonstrations.

**Published index format.** The index is a JSON array of the records above; [fixtures/lessons.json](fixtures/lessons.json) is the reference file. A host builds the array from its own catalog and passes it to the constructor.

**Concept aliases.** The built-in phrase aliases (data location, rollback and similar) were written for the Housekeeping lessons. A host passes its own with `createLessonSearcher(lessons, { concepts: { 'data-folder': ['where the files live'] } })`, or `{ concepts: {} }` for none. Keys are slugs and values are arrays of nonempty phrases; anything else throws `TypeError`.

Queries default to English and return up to five results. The caller can set locale, topic and a limit from one to twenty. Policy/index construction controls audience access. Locale and topic filter exact-ID and natural language results alike. An exact ID has priority. Ranking uses accent-normalized query terms, explicit bilingual phrase aliases and field weights. Repeat terms carry no extra weight. Unknown content, empty queries and equal best scores request clarification.

On success the return value is `{status: 'match', results: [...]}`; each result holds the title, summary, topic, audience, locale, ID and citation. An unsuccessful query takes the form `{status: 'clarify', reason: 'empty-query' | 'no-match' | 'ambiguous', results: []}`. Display the host's localized help text and a lesson-browser link. The module throws `TypeError` for an invalid option or invalid visible published record. Treat those errors as integration problems and log them via the host.

## Verification

Run from the Housekeeping root on Node 24.

~~~text
node --test --test-isolation=none "Lesson Plans/tests/search.test.mjs"
~~~

The tests cover accent handling, exact IDs and filtering, the effects of hidden or draft lessons, citations, input and result isolation, and unanswered questions. The [synthetic lesson catalog](fixtures/lessons.json) documents the record shape. For the host, open both languages, follow one citation, and ask a question with no match. Verify recovery through the normal lesson browser. If using the optional authenticated audience, test as a public user and confirm private content is absent from the delivered bundle and results.

## Integration and rollback

1. Copy the module with its tests into a review branch of the target app. Map the app's canonical lesson catalog to the record contract. Keep original records, user stories and prospective lessons in their own stores.
2. Plug results into the existing interface. Use a labeled search input and a nearby status message exposed to assistive technology. Render title and summary as text. Link to the cited named revision. For tied or unsupported queries, show the existing lesson navigation and a localized clarification message.
3. Compare natural wording, the existing browser and the new result on a held-out set of questions in both languages. Track matches, incorrect results, useful abstentions and citation health. Try translated drafts and outdated sources without exposing their contents.
4. Keep the existing lesson browser available. Roll back by reverting the review-branch integration commit or disabling the host's search entry point. The module has no persisted schema or settings to unwind.

## Español

Módulo ES para navegador y Node que consulta lecciones mediante preguntas, ID exactos y términos bilingües. Devuelve texto aportado por el catálogo con una referencia. Funciona sin modelo, dependencias, servicios remotos ni rutas del espacio de trabajo.

### Contrato del módulo

Copia `lesson-search.mjs` y usa el ejemplo de importación anterior. Cada registro incluye `id`, `locale` (`en` o `es`), `topic`, `audience` (`public`, `internal` o `restricted`), `state`, `title`, `summary`, `keywords` opcional (lista de textos) y `citation` con etiqueta, URL y revisión (`label`, `href`, `revision`). Los ID y temas usan letras ASCII minúsculas, números, puntos y guiones. Las traducciones comparten ID, único por idioma. Cada URL es HTTPS o relativa a la raíz, sin credenciales y sin ruta relativa al protocolo. La revisión indica la versión que respalda el resumen.

**Formato del índice.** Una lista JSON de los registros anteriores; [fixtures/lessons.json](fixtures/lessons.json) es el archivo de referencia. **Alias de conceptos.** Los alias integrados son de las lecciones de Housekeeping; cada aplicación aporta los suyos con la opción `concepts`, o `{ concepts: {} }` para ninguno.

`createLessonSearcher` indexa solo lecciones publicadas de la partición autorizada. La predeterminada es pública. Un consumidor autenticado puede establecer `allowedAudiences` en la construcción. Comprueba el acceso antes de entregar registros al módulo. En el navegador, distribuye solo la partición autorizada. Los registros entregados al navegador se pueden inspeccionar. Usa muestras aptas para publicación.

Las consultas comienzan en inglés y devuelven hasta cinco resultados. Puedes elegir idioma, tema y un límite de uno a veinte. El filtro de acceso se establece al construir el índice. El idioma y tema se aplican a ID exactos y consultas naturales. El ID exacto tiene prioridad. La búsqueda normaliza tildes, aplica frases bilingües explícitas y pondera campos. Los términos repetidos no suman peso. Resultados empatados, consultas vacías y contenido desconocido piden aclaración.

Un resultado positivo contiene `status: 'match'` y los resultados con título, resumen, tema, audiencia, idioma, ID y fuente. Si falta respaldo devuelve `status: 'clarify'`, un motivo y una lista vacía. Muestra indicaciones localizadas y un enlace al catálogo. `TypeError` señala configuración o registros visibles inválidos y se registra desde la aplicación.

### Verificación

Ejecuta el comando de la sección [Verification](#verification) desde la raíz con Node 24. Las pruebas cubren tildes, ID, filtros, estado de publicación, referencias, aislamiento y preguntas sin respuesta. El [catálogo sintético](fixtures/lessons.json) muestra el formato. En la aplicación, abre ambos idiomas, sigue una referencia y consulta un tema sin resultado. Verifica que el usuario pueda volver al catálogo. Si habilitas contenido autenticado, prueba como usuario público que el paquete y los resultados estén libres de material privado.

### Integración y reversión

1. Copia módulo y pruebas a una rama de revisión. Adapta el catálogo canónico a este contrato. Conserva registros, historias de usuario y lecciones en preparación en sus fuentes.
2. Usa un campo con etiqueta y un mensaje de estado accesible. Presenta título y resumen como texto. Enlaza la revisión citada. Si hay un empate o falta respaldo, presenta navegación y aclaración en el idioma correspondiente.
3. Compara resultados con preguntas nuevas en los dos idiomas. Registra aciertos, errores, abstenciones útiles y estado de las referencias. Prueba borradores y fuentes desactualizadas sin exponer su contenido.
4. Mantén disponible el navegador de lecciones. Revierte el commit de integración o desactiva el acceso de búsqueda. El módulo no guarda configuración ni migra datos.
