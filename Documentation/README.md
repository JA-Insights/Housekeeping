# Documentation ownership

Give each current fact one document and section. A product README answers four questions in order. What is this, who uses it, how do I get it running, and where do I look next? It links directly to the selected OS quickstart, FAQ, architecture and commands. A creative or analysis project can replace a preview with a concrete first deliverable and a verification step.

Organize substantive pages as product, reference, guides and records. Link to governing decisions from the current policy. Keep dated decisions, handoffs and evidence dated. Mark replaced records with a successor pointer and preserve their history. An operational handoff should have an owner, scope, revision date and expiry. Point outwards for vendor docs, external data and secure storage.

| Page | Owns | Check |
| --- | --- | --- |
| README | Purpose and navigation | A fresh reader can reach a supported setup path in one click. |
| Quickstart | Fast path, expected output, smoke test and first development change | Run on a clean checkout for every OS advertised as supported. |
| FAQ | Repeated decisions and recovery symptoms | Each answer links to one owner of the underlying instruction. |
| Commands | Flags, side effects, prerequisites and outputs | Compare with real entry points, package scripts and CLI help. |
| Architecture and data | Component boundaries, data contracts, deployment and generated outputs | Compare stable facts with source or generate computable sections. |
| Decision and record | Decision, evidence and date | Tag historical records and avoid routing live instructions through them. |

Maintain a `docs/doc-ownership.yaml` mapping from source glob to owning doc section. Check file links and Markdown anchors offline, confirm generated sections at the released commit, and update the owning doc in the same change as the fact. Keep machine-path and staleness reports advisory until owners confirm them. Surface missing quickstarts, repeated accounts of the same procedure, broken ownership pointers, unsupported OS claims and record expiry in the drift report.

## Español

Asigna cada dato vigente a un documento y sección. El README explica qué es el producto, quién lo usa, cómo iniciarlo y dónde seguir. Enlaza al inicio rápido del sistema elegido, las preguntas frecuentes, la arquitectura y los comandos. En un proyecto creativo o analítico, presenta un primer entregable comprobable.

Organiza las páginas en producto, referencia, guías y registros. Enlaza las políticas vigentes con sus decisiones. Conserva las fechas de decisiones, entregas y evidencias. Indica qué documento reemplaza a un registro y conserva su historia. Cada traspaso operativo lleva responsable, alcance, fecha de revisión y vencimiento. Usa referencias para documentación externa, datos y almacenamiento seguro.

- README. Presenta el propósito y dirige al lector a una instalación compatible.
- Inicio rápido. Cubre la ruta corta, el resultado esperado, la prueba básica y el primer cambio. Ensaya en un clon limpio por sistema compatible.
- Preguntas frecuentes. Resuelve decisiones repetidas y síntomas. Enlaza a la instrucción que tiene un responsable.
- Comandos. Registra opciones, efectos, requisitos y salidas. Compara con comandos reales y su ayuda.
- Arquitectura y datos. Describe componentes, contratos, despliegue y salidas generadas. Comprueba o genera hechos a partir de la fuente.
- Decisiones y registros. Conserva evidencia, fecha y estado histórico con enlaces a la instrucción vigente donde corresponda.

Mantén `docs/doc-ownership.yaml` con la correspondencia entre patrones de archivos y secciones. Comprueba enlaces y anclas sin red, verifica lo generado en la revisión publicada y actualiza el documento responsable en el mismo cambio. Revisa rutas de máquina, vigencia, guías faltantes, instrucciones repetidas, enlaces de propiedad, compatibilidad de sistemas y caducidad.
