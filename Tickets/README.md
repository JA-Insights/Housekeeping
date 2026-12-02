# Review tickets / Tickets para revisión

These proposals are standalone JSON review records. Review the scope and evidence before assigning or importing into a tracker. Keep the included IDs as aliases if a tracker assigns new IDs. High / alta covers gating work; normal / normal covers planned improvements; low / baja covers a naming choice.

Estas propuestas son registros JSON para revisión. Revisa alcance y evidencia antes de asignar o importar a un gestor. Conserva los IDs como alias si el gestor asigna otros. La prioridad alta indica controles necesarios, normal identifica mejoras y baja corresponde a una elección de nombre.

| ID | Proposal | Propuesta | Priority / Prioridad | Depends on / Depende de |
| --- | --- | --- | --- | --- |
| [hk-01](hk-01.json) | Choose the workspace boundary | Elige el límite del espacio | high | — |
| [hk-02](hk-02.json) | Rehearse preserving umbrella Git history | Ensaya conservar el historial de la raíz | high | hk-01 |
| [hk-03](hk-03.json) | Preserve existing ticket history during migration | Conserva el historial de tickets en el traslado | high | hk-02 |
| [hk-04](hk-04.json) | Reconcile local ticket runtime state | Concilia el estado local de tickets | high | hk-03 |
| [hk-05](hk-05.json) | Choose the secure-storage parent | Elige el padre del almacenamiento seguro | high | hk-01 |
| [hk-06](hk-06.json) | Rehearse the product data vault move | Ensaya el traslado del almacén de datos | high | hk-05 |
| [hk-07](hk-07.json) | Package shared maintenance tools | Empaqueta herramientas compartidas | normal | hk-01 |
| [hk-08](hk-08.json) | Disambiguate archives and local clutter | Aclara archivos históricos y residuos | normal | hk-01 |
| [hk-09](hk-09.json) | Make project promotion repeatable | Haz repetible la promoción de proyectos | high | hk-01 |
| [hk-10](hk-10.json) | Establish the method product folder | Establece la carpeta del producto de método | high | hk-01, hk-09 |
| [hk-11](hk-11.json) | Establish the services product checkout | Establece el clon del producto de servicios | high | hk-01, hk-05 |
| [hk-12](hk-12.json) | Make the data-backed product independent | Independiza el producto con datos | normal | hk-02, hk-06 |
| [hk-13](hk-13.json) | Clarify the creative project sources | Aclara las fuentes del proyecto creativo | normal | hk-02, hk-05 |
| [hk-14](hk-14.json) | Verify the spreadsheet product handoff | Verifica el traspaso del producto de hojas | normal | hk-02 |
| [hk-15](hk-15.json) | Give metrics and brand assets owners | Asigna responsables a métricas y marca | normal | hk-03, hk-07 |
| [hk-16](hk-16.json) | Resolve duplicate skill sources | Resuelve fuentes de habilidades duplicadas | high | — |
| [hk-17](hk-17.json) | Pin the master skills catalog | Fija el catálogo maestro de habilidades | high | hk-16 |
| [hk-18](hk-18.json) | Load policy from a standalone checkout | Carga políticas desde un clon independiente | high | hk-17 |
| [hk-19](hk-19.json) | Route proven lessons back to the catalog | Devuelve lecciones probadas al catálogo | normal | hk-17 |
| [hk-20](hk-20.json) | Gate premium policy outside public Git | Protege políticas de pago fuera de Git público | high | hk-17, hk-18 |
| [hk-21](hk-21.json) | Compare baseline and skill-assisted work | Compara trabajo base y con habilidad | normal | hk-18, hk-20 |
| [hk-22](hk-22.json) | Schedule and own drift checks | Programa y asigna controles de desviación | high | hk-17 |
| [hk-23](hk-23.json) | Assign one owner to each doc fact | Asigna un responsable a cada dato documental | high | hk-01 |
| [hk-24](hk-24.json) | Ship an OS quickstart and FAQ kit | Entrega inicio rápido y FAQ por sistema | normal | hk-23 |
| [hk-25](hk-25.json) | Record the enterprise bilingual scope | Registra el alcance bilingüe general | high | — |
| [hk-26](hk-26.json) | Run the employee translation pilot | Ejecuta el piloto de traducción | high | hk-25 |
| [hk-27](hk-27.json) | Backfill comments without code changes | Completa comentarios sin cambiar código | normal | hk-26 |
| [hk-28](hk-28.json) | Backfill and maintain both doc locales | Completa y mantiene los idiomas documentales | normal | hk-23, hk-26 |
| [hk-29](hk-29.json) | Choose a sports analytics name | Elige un nombre de análisis deportivo | low | hk-01 |
| [hk-30](hk-30.json) | Consolidate incubation without losing refs | Unifica candidatos sin perder referencias | normal | hk-02, hk-09 |
| [hk-31](hk-31.json) | Resolve broken links and stale handoffs | Resuelve enlaces rotos y traspasos obsoletos | normal | hk-23 |
| [hk-32](hk-32.json) | Verify the workflow engine boundary | Verifica el límite del motor operativo | normal | hk-02, hk-03, hk-24 |

The [schema](schema.json) defines the format. Verify IDs, dependencies and guide links together. The ticket is a proposal until an owner records a decision. A project tracker can map outcome, acceptance and verification directly after approval.

El [esquema](schema.json) define el formato. Comprueba IDs, dependencias y enlaces en conjunto. El ticket sigue en propuesta hasta que un responsable registre una decisión. Un gestor de proyectos puede importar resultado, aceptación y validación después de la aprobación.
