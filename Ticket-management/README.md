# Ticket management

Use these guidelines with the tracker and development workflow your team already uses. Save this page in the repository or link it from the tracker. A person can apply all the steps manually. Automation may suggest matches and flag problems for review.

Working from a chat thread or an offline note? Use the [copyable update and receipt](Thread-handoff.md). ¿Trabajas desde un hilo o una nota sin conexión? Usa la [ficha de actualización y acuse](Thread-handoff.md).

## Classify and route

Give every ticket a stable ID, owning project, primary kind, lifecycle state, urgency, owner role and access level. Add optional topic and component tags. Keep category, status and priority independent. Define terms once and map them to the local tracker. A ticket can link to several projects while keeping one owner.

| Kind | Use | Ready evidence |
| --- | --- | --- |
| Defect | An observable behavior breaks a contract | Expected and observed behavior, reproduction, test or inspection |
| Change | A new or altered capability | User outcome, acceptance, limits and validation |
| Decision | A choice with material consequences | Options, recommendation, decision owner and constraints |
| Investigation | A question whose answer changes work | Question, scope, evidence method and stopping point |
| Maintenance | Keep or restore an existing property | Owning component and before/after check |
| Documentation | A fact, instruction or example needs a fix | Owning document, audience and verification |
| Release | Ship a defined revision | Revision, checks, rollout and recovery |

## Search before creating

Search open and closed work, archived IDs, aliases, alternate terms and even different components if they share a contract. Use title and intended outcome first. Read candidate acceptance, evidence, resolution and relationships. Record the queries and top considered matches if the result affects the decision. Ask which independently observable result would exist after the work. Similar wording or the same component is a cue to inspect.

| Relationship or action | Meaning |
| --- | --- |
| Amend | Same deliverable plus another acceptance case. Put it on the existing ticket and keep the request's provenance. |
| Duplicate of | Same verifiable result under equivalent scope. Pick the canonical ID. Preserve incoming links, notes and evidence. |
| Merge | Overlapping work can reach one reviewable result. Carry over unique acceptance and evidence. Record each old ID and its destination. |
| Split | A ticket has independently useful outcomes, different owners, or work that can ship or revert separately. Keep the parent or record a successor map. |
| Related | Shared topic, evidence or coordination. Neither outcome needs to wait. |
| Depends on / blocks | The next ticket cannot meet its acceptance without a specific prerequisite. Store the direction once and show the inverse in views. State the missing evidence or capability. |
| Supersedes | A later decision explicitly replaces a policy or selected outcome. Keep the prior record and reason. |
| Follow-up | The earlier work is done and a new outcome remains. Preserve the earlier evidence and link the new work. |

Choose the canonical ticket using ownership, evidence, current decision and connected work. Preserve discussion, attachments and access rules when merging or splitting. Fix cycles by stating which deliverable must exist first. A release review can gate shipping while development and review remain separately ordered. Retest the graph for missing, cyclic or self references and stale blockers after every bulk change. A candidate match is a review prompt. Apply dispositions once the owner confirms them.

## Lifecycle and evidence

Record the goal, acceptance, how to validate, relevant references, rollback when needed, and next responsible role before work starts. Carry one primary outcome per ticket. Use a visible state such as captured, ready, in progress, blocked, in review, accepted, closed or parked. Require blocking reason, owner and next check-in. Record status transitions, corrections and decisions in the history. An implementation claim, test output and user acceptance each provide different proof.

For a bulk audit, inventory every source, preserve stable IDs, validate structured links, rank against titles and outcomes, manually check leading candidates and record coverage, owners and pending choices. A tracked ticket can be poorly classified even when it passes structural validation. Revisit low-confidence matches and multi-owner work as part of regular triage. See the [ticket history packaging guide](History.md).

## Español

Aplica estas pautas con el gestor y flujo de desarrollo de tu equipo. Guárdalas en el repositorio o enlázalas desde el gestor. Una persona puede seguirlas a mano. La automatización puede sugerir coincidencias y señalar problemas para revisión.

### Clasifica y asigna

Cada ticket lleva ID estable, proyecto responsable, tipo principal, estado, urgencia, responsable y nivel de acceso. Añade etiquetas temáticas o de componente si sirven. Define cada término una vez y asígnalo al gestor. Un ticket puede enlazar varios proyectos y mantener un solo responsable.

- **Defecto.** Describe comportamiento esperado, resultado observado, reproducción y prueba.
- **Cambio.** Describe resultado para el usuario, aceptación, límites y verificación.
- **Decisión.** Registra opciones, recomendación, responsable y restricciones.
- **Investigación.** Registra pregunta, alcance, método y criterio de cierre.
- **Mantenimiento.** Nombra el componente y la verificación antes y después.
- **Documentación.** Nombra el documento responsable, audiencia y validación.
- **Publicación.** Define revisión, controles, despliegue y recuperación.

### Busca antes de crear

Busca trabajo abierto y cerrado, IDs archivados, alias, términos alternativos y componentes que compartan contrato. Lee título, resultado, aceptación, evidencia, resolución y enlaces. Si la búsqueda cambia la decisión, registra consultas y candidatos principales. Evalúa qué resultado observable quedaría tras el trabajo. Una redacción parecida indica que conviene revisar.

- **Amplía.** Mismo entregable con un caso adicional. Conserva la procedencia.
- **Duplicado de.** Mismo resultado comprobable y alcance equivalente. Elige ID canónico y conserva enlaces y evidencia.
- **Fusiona.** Los trabajos solapados pueden tener un resultado. Lleva los criterios únicos y registra cada ID anterior y su destino.
- **Divide.** Hay resultados, responsables o cambios que se pueden revisar o revertir por separado. Conserva padre o mapa de sucesores.
- **Relacionado.** Tema o coordinación compartidos sin requisito de espera.
- **Depende de / bloquea.** Hace falta un resultado previo para cumplir la aceptación. Guarda la dirección una vez y muestra la inversa. Describe la evidencia o capacidad faltante.
- **Sustituye.** Una decisión posterior reemplaza explícitamente la anterior. Conserva el motivo y el historial.
- **Seguimiento.** Terminó el trabajo anterior y queda un resultado nuevo. Conserva la evidencia y enlaza.

Elige el registro canónico según responsabilidad, evidencia, decisión y enlaces. Conserva discusión, adjuntos y permisos al fusionar o dividir. Rompe ciclos aclarando qué resultado va primero. La revisión puede condicionar la publicación en una etapa posterior. Vuelve a comprobar referencias inexistentes, ciclos, referencias a sí mismo y bloqueos caducados. Confirma cada decisión antes de aplicarla.

### Ciclo y evidencia

Registra objetivo, aceptación, validación, referencias, reversión cuando corresponda y próximo responsable antes de empezar. Cada ticket tiene un resultado principal. Usa un estado visible como capturado, listo, en curso, bloqueado, en revisión, aceptado, cerrado o aparcado. Si se bloquea, indica motivo, responsable y fecha de revisión. Registra transiciones, correcciones y decisiones en el historial. La implementación, las pruebas y la aceptación aportan evidencias distintas.

En una auditoría en lote, inventaría las fuentes, conserva IDs, valida enlaces, ordena coincidencias por título y resultado, revisa los casos principales y registra cobertura, responsables y decisiones pendientes. Vuelve a examinar coincidencias dudosas y trabajos con varios responsables. Consulta la [guía de historial](History.md).
