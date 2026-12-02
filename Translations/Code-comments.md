# Code comment draft

Use EN and ES markers on explanatory comment pairs. Describe purpose, non-obvious behavior, inputs and outputs where appropriate, error conditions and links to the owning documentation. Apply the existing bilingual docstring rule only where the owning project has classified a docstring as documentation prose and verified whether callers, help output, introspection or tests depend on it.

~~~python
# EN: Keep the original order so the first matching rule remains authoritative.
# ES: Conserva el orden original para que la primera regla aplicable siga vigente.
# Docs: docs/rule-order.md#precedence
~~~

Exclude interpreter directives, encoding declarations, suppression comments, formatter control markers, pragmas, generated banners and machine-consumed annotation content from textual rewrites. Add a bilingual explanatory comment beside a directive when a human needs its rationale. Keep legal and licensed notices as required and attach translations according to their owners. For notebooks, classify explanatory cells as documents and executable cells as code.

Before accepting a comment batch, compare normalized executable tokens with the source revision, use language-aware handling for docstrings and directives, run syntax/type checks and focused tests, then inspect the diff and help output where relevant. Bilingual markers check presence. A fluent reviewer checks technical equivalence.

## Español

Usa las marcas EN y ES en comentarios explicativos. Describe propósito, comportamiento poco evidente, entradas, salidas, errores y enlaces al documento responsable. Aplica la regla de cadenas de documentación cuando sean texto explicativo y se haya comprobado si influyen en ayuda, introspección o pruebas.

Conserva directivas del intérprete, declaraciones de codificación, supresiones, controles del formateador, pragmas, encabezados generados y anotaciones consumidas por herramientas. Explica los motivos en un comentario bilingüe contiguo cuando ayude. Conserva avisos legales y con licencia. En cuadernos, distingue celdas explicativas y ejecutables.

Antes de aprobar, compara los elementos ejecutables con la revisión de origen y distingue cadenas de documentación y directivas. Ejecuta controles sintácticos, de tipos y pruebas específicas. Revisa diferencias y ayuda cuando corresponda. Las marcas comprueban presencia. La revisión lingüística comprueba equivalencia técnica.
