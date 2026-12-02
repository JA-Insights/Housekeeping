# Project promotion

Keep a candidate in `projects/` until the owner approves a named product or tool destination. The organization owns the promotion contract and publishes a pinned copy of the tool and templates. Both root sessions and independent product checkouts can run the same contract.

## Stages and gates

| Stage | Owner | Output |
| --- | --- | --- |
| Register | Candidate owner | Stable ID, name, alias, purpose, current path, stage, audience, next review and eventual owner. |
| Evaluate | Candidate owner and reviewer | Outcome, alternatives, tests or project-specific demonstration, evidence, edition fit and support expectations. |
| Prepare | Destination owner | Old-to-new map, branch and data ownership, dependent references, collision check, backup and rollback rehearsal. |
| Approve | Organization owner | Record the chosen destination, package revision, scope, accepted risks and execution owner. |
| Rehearse | Execution owner | Use a disposable copy. Resolve references, rehearse restore, run the read-only gate and check standalone startup. |
| Cut over | Execution owner | Apply the approved plan in bounded operations. Confirm active writer, Git refs, paths, permissions, data contracts and document redirects. |
| Review | Reviewer | Recheck clean-clone behavior, registry, old aliases and releases. Keep rollback materials until the review window closes. |

Park a failed candidate with its evidence, owner and revisit date. If the verification fails after an applied move, stop new writes, recover the previous state through the agreed rollback, and reconcile work performed after cutover. Treat Git history, local dirty state, backing data and run queues as separate recovery items.

## Run the rehearsal

From the project checkout, run the following with Python 3.10 or newer. On Windows, `py -3` can launch the same command.

~~~console
python3 Promotion/promotion.py Promotion/examples/plan.json --workspace Promotion/examples/workspace
~~~

Pass your own workspace and plan explicitly. Use forward-slash-relative paths. The source is one immediate child of `projects/`. The destination is a new product directory at the workspace root or a new tool directory under an existing `tools/`. Use synthetic fixtures for public examples. The plan contains an owner role and opaque evidence locators for decision, backup, history, dependencies, audience, onboarding and rollback.

Exit 0 and `ready` mean the plan has the required fields, the source and destination parent are ordinary directories, and the target name is free. Exit 1 and `blocked` identify the failed gates. The tool reads path state without moving the candidate. The reviewer follows evidence locators to establish that a receipt is real. This prototype checks presence and path conditions. It does not inspect file contents, snapshot Git history, grant approval or perform a production move.

## Español

Mantén el candidato en `projects/` hasta que se apruebe su destino. La organización administra el contrato y distribuye versiones fijas de la herramienta y la plantilla. El mismo procedimiento funciona desde la raíz o desde un clon independiente.

1. Registra ID, nombre, alias, propósito, ruta, etapa, audiencia, responsable y próxima revisión.
2. Evalúa resultados, alternativas, pruebas o demostración, edición e impacto de soporte.
3. Prepara el mapa de rutas, ramas, datos, dependencias, posible colisión, copia y reversión.
4. Obtén la decisión del propietario con destino, revisión, alcance, riesgos y responsable.
5. Ensaya en una copia desechable. Comprueba referencias, restauración e inicio independiente.
6. Aplica el plan aprobado en pasos acotados. Verifica escritor, Git, rutas, permisos, datos y enlaces.
7. Revisa el clon, registro, alias y versión. Conserva la recuperación hasta cerrar la revisión.

Conserva los candidatos aparcados con evidencia y fecha. Tras un fallo posterior al traslado, detén escrituras, recupera el estado acordado y concilia cambios nuevos. Trata historial, cambios locales, almacenes y colas por separado.

Ejecuta el comando con Python 3.10 o posterior. En Windows puedes usar `py -3`. Indica el espacio y el plan con rutas relativas y barras normales. El origen es un hijo directo de `projects/`. El destino es un directorio nuevo de producto en la raíz o de herramienta bajo `tools/`. El plan reúne referencias opacas de decisión, copia, historial, dependencias, audiencia, incorporación y reversión.

Salida 0 y `ready` indican que los campos y rutas pasan el ensayo. Salida 1 y `blocked` indican los controles fallidos. La herramienta solo lee rutas. El revisor comprueba los recibos reales. Este prototipo no concede aprobación, copia datos ni realiza el traslado.
