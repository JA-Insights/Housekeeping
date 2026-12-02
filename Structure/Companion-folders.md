# Companion folders

A companion folder is a directory outside the checkout that supports a product or tool. Use `Purpose (product-key)` for display names. Keep the stable key and configured location in the product manifest. A short key is useful even when the display name or checkout spelling changes.

| Example | Use |
| --- | --- |
| `Data (sample-app)/` | Actual inputs, datasets and generated results with their own access and retention. |
| `Ticket history (sample-app)/` | An optional private shared activity store for several checkouts of the same product. |
| `Evidence (sample-app)/` | Internal observations, verification receipts and licensed case material. |
| `Backups (sample-app)/` | Reversible copies under the backup owner's policy. |
| `Secure docs (sample-app)/` | Product-specific confidential records when separately approved. A shared secure store can use its existing name. |

Keep these folders beside the source only when their parent has suitable permissions and sync configuration. Resolve them through explicit configuration or a supported local default. Put a small scope and ownership note in the companion folder when the audience permits. Source-controlled README, schema and synthetic examples show how to use the interface. Product source can remain portable while companions move and recover independently.

## Español

Una carpeta complementaria está fuera del clon y apoya un producto o herramienta. Usa `Propósito (clave-del-producto)` como nombre visible. Conserva la clave estable y la ubicación configurada en el manifiesto.

- `Data (sample-app)/` guarda entradas, conjuntos de datos y resultados con acceso y retención propios.
- `Ticket history (sample-app)/` guarda actividad privada compartida por varios clones.
- `Evidence (sample-app)/` guarda observaciones, comprobantes y materiales con licencia.
- `Backups (sample-app)/` guarda copias conforme a la política de recuperación.
- `Secure docs (sample-app)/` guarda registros confidenciales aprobados. Un almacén común puede conservar su nombre.

Coloca estas carpetas junto al código cuando permisos y sincronización lo permitan. Resuelve su ubicación con configuración explícita o un valor local compatible. Añade alcance y responsable cuando la audiencia lo permita. El repositorio conserva README, esquema y ejemplos sintéticos para usar el contrato. Las carpetas complementarias se pueden trasladar y recuperar por separado.
