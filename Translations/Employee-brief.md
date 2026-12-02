# Employee pilot brief

## Assignment

Translate the four approved pilot artifacts using the tracked source revisions. Finish each with a language review, technical review and a repeatable check. Capture time separately for inventory, translation, technical review and rework. Report where context or a governing decision is missing.

## Working checklist

1. Open the source at the revision in the [tracking template](tracking-template.json). Confirm the audience and tool authorization. Flag licensed, personal or third-party material before sending it anywhere.
2. Read the canonical glossary. Keep commands, names and path tokens exact. Put a glossary question in the review queue with an example and proposed translation.
3. Write the second locale. Keep headers, anchors, tables and warning/action terms aligned. For prose, use natural language. For source comments, explain purpose, behavior, input/output contracts, errors and reasons.
4. Ask the domain reviewer to run the same commands using both locales. Ask a fluent reviewer to check that the instructions carry the same meaning. Mark each check with revision and disposition.
5. Commit translation separately when possible. Log source revision, evidence, remaining issues and the follow-up owner. If policy or the source changes meanwhile, mark the translation stale and re-review.

## Ranked terminology draft

| English | Spanish | Use |
| --- | --- | --- |
| workspace | espacio de trabajo | Organizational or development container |
| repository | repositorio | Git storage and history |
| checkout | copia de trabajo | Working copy, keep the command `git checkout` literal |
| quickstart | inicio rápido | Short setup path |
| source of truth | fuente de referencia | One designated owner of a fact |
| drift | desviación | Difference between current evidence and its governing source |
| promotion | promoción | Moving a candidate into an owned product or tool location |
| rollback | reversión | Recovery of an earlier approved state |
| access entitlement | derecho de acceso | Permission to receive gated materials |
| data vault | almacén de datos protegido | Controlled external data location |

## Español

Traduce los cuatro artefactos aprobados desde las revisiones indicadas. Completa la revisión lingüística y técnica y una verificación repetible. Registra por separado tiempo de inventario, traducción, revisión y correcciones. Indica dónde falta contexto o una decisión.

1. Abre la fuente según la [plantilla](tracking-template.json). Confirma audiencia y herramientas. Señala materiales personales, de terceros o con licencia antes de enviarlos.
2. Lee el glosario. Mantén comandos, nombres y rutas. Registra dudas con ejemplo y propuesta.
3. Redacta el segundo idioma. Alinea encabezados, anclas, tablas, alertas y acciones. Explica en comentarios finalidad, comportamiento, contratos, errores y motivos.
4. Pide al revisor técnico que ejecute los mismos comandos en ambos idiomas y a una persona con dominio del idioma que confirme equivalencia. Registra revisión y resultado.
5. Haz un commit de traducción separado cuando sea posible. Registra origen, evidencia, pendientes y responsable. Si cambia la fuente, marca la traducción pendiente de revisión.
