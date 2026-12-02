# Workspace structure

The workspace is a directory that can contain several repositories. The umbrella owns navigation, policy pointers and project registration. Product owners own their code and product documentation. Move the operational Git repository below the umbrella before removing the outer Git boundary. A repository under the workspace stays usable by an ordinary clone in another location.

## Proposed layout

~~~text
<parent>/
  <workspace>/                   # Organizational directory
    README.md                    # Small map of products, projects and tools
    <six promoted products>/     # Independent checkouts or managed folders
    projects/                    # Candidates, research and review packages
    tools/                       # Shared utilities and maintenance tooling
    standards/                   # Canonical rules, skills and learning index
    operations/                  # Private workflow repository and records
  <secure storage>/              # Separately protected
  <product data vaults>/         # Separate paths and access policies
~~~

Choose display names independently of directory slugs, identifiers and remote names. Store those mappings and aliases in the private registry. In rules and examples, prefer repo-relative paths and configured locations. Each product root earns its README, ignore rules, license where applicable, package manifests, source, tests and docs. Stack-specific folders belong inside the product. Use a one-line purpose and owner for any additional root directory.

## Move ownership

| Item | Destination or action | Required proof |
| --- | --- | --- |
| Existing shared ticket store and activity journals | Preserve together in a private workflow repository during migration. Give each product its own history contract and assign one writer per canonical store. | Compare ticket and event identities, chain validation and read-only board output before switching the writer. |
| Runtime indexes, caches and pending queues | Explicit local state directory | Rebuild derived indexes. Reconcile pending, recovery and undo state before any cleanup. |
| Shared maintenance scripts and their tests | Owning standalone tool or workflow repository | Run the same tests from a clean clone and check scripts that infer their home from the old layout. |
| Unpromoted repos | Projects, retaining their Git history | Preserve dirty work, branches, tags, aliases and relevant remotes. |
| Old snapshots and intake | Owner-specific records or controlled archive | Record provenance, access and retention. Compare hashes and restore a sample before reuse or retirement. |
| Third-party materials, personal files, licensed data and backups | Approved private store with a separate access boundary | Owner confirms audience and retention. Use a pointer or synthetic fixture in ordinary repositories. |
| Third-party installations and sync artifacts | Local application or runtime storage | Record the owning process and confirm that it can rebuild or reopen the item. |

Use the old layout as a recovery checkpoint. Export a reviewed mapping from old path to new path, including Git owner, audience, dependent commands and rollback action. Take a consistent backup, rehearse on copies, test in a new shell and from an independent checkout, then switch once. Do not start two writers against the two locations. Preserve unresolved dirty branches and pending state before retiring the old layout.

Use the [companion folder convention](Companion-folders.md) for external data. Follow the [history packaging guide](../Ticket-management/History.md) when a product ships ticket support.

## Español

El espacio de trabajo es un directorio que puede contener varios repositorios. La organización administra la navegación, las referencias a políticas y el registro de proyectos. Cada producto conserva su código y documentación. Traslada primero el repositorio operativo a un nivel inferior. Cada repositorio debe funcionar también al clonarlo en otra ubicación.

La raíz propuesta contiene un README breve, seis productos promovidos, `projects/` para candidatos, `tools/` para utilidades compartidas, `standards/` para estándares y aprendizajes, y `operations/` para el repositorio privado de operaciones. Los almacenes seguros y los datos de producto quedan junto al espacio, con sus propios permisos.

Separa nombres visibles, nombres de carpeta, identificadores y repositorios remotos. Guarda su correspondencia y sus alias en el registro privado. Mantén instrucciones con rutas relativas o ubicaciones configuradas. Dentro de cada producto conserva README, archivos de exclusión, licencia cuando corresponda, manifiestos, código, pruebas y documentación según su tecnología.

- Conserva juntos los tickets, su historial y las reglas durante el traslado. Cada producto distribuye su contrato de historial. Asigna un escritor por almacén y verifica IDs, cadena y vista de solo lectura.
- Reconstruye los índices derivados y concilia las colas pendientes, los registros de recuperación y las operaciones de deshacer.
- Entrega cada script de mantenimiento junto con sus pruebas al repositorio responsable. Valida sus rutas en un clon limpio.
- Conserva ramas, etiquetas, cambios locales y alias de los proyectos en evaluación.
- Guarda evidencias históricas con su procedencia, permisos y retención. Verifica sumas y restaura una muestra.
- Mantén los archivos personales, de terceros y con licencia en almacenes autorizados. Usa referencias o muestras sintéticas en los repositorios.
- Identifica qué proceso administra cada instalación externa o residuo de sincronización antes de limpiar.

Conserva la disposición anterior como punto de recuperación. Revisa el mapa de rutas, propietarios, audiencias, comandos y acciones de reversión. Haz una copia coherente, ensaya el cambio, prueba desde una terminal nueva y un clon independiente y activa un solo escritor. Resuelve el estado pendiente antes de retirar el diseño anterior.
