# Bilingual rollout

Draft mandate. Every human-authored document and every in-scope source-code comment is available in English and Spanish across the workspace. Preserve identifiers, commands, paths, key names, protocol constants and executable code. Treat UI localization, runtime strings and machine-generated output as separately tracked surfaces. Regenerate outputs from bilingual sources when appropriate. Preserve third-party originals, signed documents and immutable records. Use an authorized translated sidecar linked to the exact original revision when those records are eligible.

## Work for the employee and reviewers

| Phase | Work | Completion evidence |
| --- | --- | --- |
| 0. Scope and access | Owner confirms two locales, what is editable, who may see each store, scope precedence and review assignments. Establish baseline counts by repository, visibility and artifact type. | Approved scope, precise denominator, starting revisions and a private review queue. |
| 1. Pilot | Choose one README, one OS quickstart, one comment-heavy module and one historical sidecar. Set glossary conventions and locale layout. | Second-language and technical review, intact commands and code checks, clean walkthroughs in both languages. |
| 2. Highest-use surfaces | Translate umbrella start page, standards, security/operations instructions, critical FAQs and all supported OS quickstarts. | Pinned workflow version, support receipts, equivalent decision guidance and agreed terminology. |
| 3. Product and repository backfill | Translate new or touched content as it changes and queue the legacy inventory by owner, risk and estimated effort. Begin with onboarding and operational controls, then process remaining legacy pages and comments. | Locale coverage and reviewer receipts by source revision. Exceptions have a reason, owner and expiry. |
| 4. Records and upkeep | Translate eligible records with sidecars, maintain the glossary, report changed source hashes, and review a representative subset each release. | Coverage, source-to-translation lag, expiry reopen rate and unresolved exceptions. |

Keep compact instructions side by side where a reader benefits from seeing both. For long guides, pair English and Spanish files with reciprocal links and stable document IDs. Use English as the proposed default source locale for existing files and allow another source locale explicitly. A row records source locale, source revision, variant, owner, reviewer, audience, status and the next review date. A live change updates the canonical document, both locales and the glossary entry that owns a changed term. When translation needs follow-up, show the older revision and link the review ticket. Encrypt and limit access to the employee's private working set. Use only translation workflows approved for the audience of the input.

Keep the root file named `README.md`. Use **Léame** as a Spanish heading and link longer Spanish versions from the root, for example at `docs/es/README.md`. A translated summary can be labeled as such. Full parity requires both versions to carry the same instructions, links, tables and qualifications. A language marker alone only verifies presence. [GitHub's Spanish README documentation](https://docs.github.com/es/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes)

## Español

Mandato propuesto. Todos los documentos de autoría humana y todos los comentarios de código incluidos en el alcance se ofrecen en inglés y español. Conserva identificadores, comandos, rutas, claves, constantes de protocolo y código ejecutable. Registra por separado interfaz, textos de ejecución y salidas generadas. Vuelve a generar resultados desde fuentes bilingües cuando corresponda. Conserva originales externos, firmados e inmutables. Usa un documento paralelo autorizado vinculado a la revisión exacta cuando se permita traducir un registro.

1. **Alcance y acceso.** Confirma idiomas, edición, audiencia, precedencia y revisores. Cuenta archivos por repositorio, acceso y tipo. Guarda alcance, denominador, revisiones iniciales y cola privada.
2. **Piloto.** Elige un README, una guía de sistema, un módulo con comentarios y un registro histórico. Acordad glosario y estructura. Demuestra revisión técnica y lingüística, comandos intactos y una ejecución limpia en ambos idiomas.
3. **Superficies de mayor uso.** Traduce inicio, estándares, seguridad, operaciones, FAQ clave y guías del sistema. Fija la versión y comprueba términos y decisiones equivalentes.
4. **Trabajo por repositorio.** Traduce los cambios nuevos y revisa lo pendiente por responsable, riesgo y estimación. Empieza por incorporación y controles operativos. Registra cobertura, recepciones de revisión y excepciones con motivo y vencimiento.
5. **Registros y mantenimiento.** Traduce registros elegibles con documentos paralelos. Mantén el glosario y avisa cuando cambie la suma de origen. Muestrea en cada versión y mide retraso, reapertura y excepciones.

Agrupa textos breves donde ayude al lector. Para guías largas, usa archivos enlazados por ambos lados e IDs estables. Usa inglés como origen inicial propuesto y registra cualquier otro origen. Cada fila incluye idioma de origen, revisión, variante, responsable, revisor, audiencia, estado y próxima revisión. Actualiza el documento responsable, los idiomas y el término del glosario cuando cambie un hecho. Si una traducción queda pendiente, muestra su revisión y el ticket. Limita el acceso al conjunto privado del empleado y usa flujos autorizados para la audiencia.

Conserva `README.md` como nombre en la raíz. Usa **Léame** como encabezado en español y enlaza versiones extensas desde la raíz, por ejemplo en `docs/es/README.md`. Identifica un resumen traducido como resumen. Para paridad completa, ambas versiones incluyen las mismas instrucciones, tablas, enlaces y salvedades. Una marca solo acredita presencia. [Documentación de GitHub sobre README](https://docs.github.com/es/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes)
