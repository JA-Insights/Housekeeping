# Install-ready ticket history

A product release should ship the history contract and sensible defaults. A fresh checkout can create a ticket, record a transition and read the timeline without a separate tracker or AI agent. A team can also configure an adapter for the tracker it already uses.

| Location | Contents |
| --- | --- |
| `ticket-history/` in the source repo | Tracked schema, defaults, procedural docs, synthetic fixture, import/export contract and optional tracker adapter. |
| `.ticket-history/events/` inside the checkout | Default local activity store, initialized on first use and Git-ignored. An empty history is usable immediately. |
| `Ticket history (<key>)/` beside the repo | Optional companion folder for sharing a history across checkouts or placing it under separate backup and permissions. Configure it explicitly. |
| Existing team tracker or authorized shared store | Optional authoritative history. Keep a local derived cache, preserve stable foreign IDs and authorize access first. |

One owner writes to the authoritative history for a product or account. A full tracker can own issue state and activity. A file-backed product can own its event journal directly. A synchronized index or a workspace-wide dashboard reads from the owners and can be rebuilt. Export public release notes as reviewed summaries. Teams using a private work repository can opt into versioning approved history with an explicit access and retention policy.

## Package and verify

- Keep a tracked, versioned manifest or defaults and a starter ignore rule for runtime journals, caches and unreviewed exports. Commit only synthetic examples to a public product. See the [ignore and config examples](Templates/README.md).
- Initialize idempotently. Resolve explicit configuration before defaults, report the selected location, and fail clearly if an explicit store is unavailable. Reruns preserve existing data. No empty-directory commit is required.
- Use a documented append-only event format with stable event and ticket IDs, per-ticket ordering, operation kind, timestamp, actor reference, source and a minimal permitted payload. Corrections append a compensating event. Preserve identifiers during import. Reject duplicated, missing or out-of-order batches with actionable evidence and define concurrency controls before supporting multiple writers.
- Back up authoritative history and test restore, replay, privacy and access. Rebuild indexes from the original journal. Log which data is authoritative, derived or explicitly public.
- On a disposable clean checkout, initialize twice, create a synthetic ticket, change its state and read the timeline. Confirm local files stay ignored, tracked schema stays visible, import is idempotent, and restore produces the same timeline. Then try the team's adapter and confirm that only one store accepts writes.

## Español

Cada versión distribuye el contrato de historial y una configuración inicial. Desde un clon limpio, una persona puede crear un ticket, registrar un cambio y leer la cronología sin instalar otro gestor ni usar IA. El equipo puede configurar un adaptador para su gestor habitual.

- `ticket-history/` en el repositorio guarda esquema, configuración, instrucciones, ejemplos sintéticos y contratos de importación y exportación.
- `.ticket-history/events/` en el clon guarda actividad local, se inicializa en el primer uso y queda excluido de Git. El historial vacío ya se puede usar.
- `Ticket history (<clave>)/` junto al repositorio es una carpeta complementaria opcional para varios clones, copias o permisos propios.
- Un gestor o almacén autorizado puede actuar como fuente canónica. La copia local derivada conserva IDs externos y requiere acceso autorizado.

Un responsable escribe en la fuente canónica. El gestor puede administrar estado y actividad. Un producto con archivos puede administrar su propio diario. Un índice o tablero general lee desde las fuentes y se reconstruye. Las notas públicas son resúmenes revisados. Un repositorio privado puede versionar historial autorizado con política explícita de acceso y retención.

Distribuye un manifiesto versionado, exclusiones, muestras sintéticas y documentación. Inicializa sin duplicar ni borrar datos. Da prioridad a configuraciones explícitas y señala errores de acceso. Registra eventos de solo anexado con IDs estables, orden, tipo, hora, actor, origen y datos mínimos permitidos. Las correcciones son otros eventos. Controla duplicados, orden y concurrencia. Haz copias y ensaya restauración, reconstrucción y permisos. En un clon limpio, inicializa dos veces, crea un ticket, cambia su estado y verifica la cronología y las exclusiones. Prueba importación sin duplicados, restauración y escritor único. Consulta las [plantillas](Templates/README.md).
