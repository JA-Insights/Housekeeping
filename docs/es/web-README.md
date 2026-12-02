# Herramienta de navegador de Housekeeping (Léame)

> Traducción completa de [web/README.md](../../web/README.md). Si la fuente cambió después de la revisión anotada en [pilot-tracking.json](../../Translations/pilot-tracking.json), esta traducción está pendiente de revisión.

[Ver el ejemplo de escritorio](../../web/desktop-preview.png)

Desde esta copia de trabajo ejecuta `python -m http.server 8100 --bind 127.0.0.1 --directory web`. En Windows, usa `py -3` si hace falta. Abre `http://127.0.0.1:8100/` y elige **Try an example** (Probar un ejemplo). Verás un duplicado, una referencia ausente y un ciclo de dependencias. Cambia a español y exporta los resultados. Detén el servidor con Ctrl+C al terminar.

## Entrada

Pega o abre un arreglo JSON UTF-8 de hasta 500 entradas y 2 MB. Cada registro necesita `id` y `title` de texto. Añade `outcome` y listas opcionales de IDs en `depends_on`, `blocks` o `related`. Consulta las [pautas de tickets](../../Ticket-management/README.md) para interpretar hallazgos. El navegador no actualiza el gestor ni conserva la entrada entre visitas. Los hallazgos son sugerencias. Una referencia ausente puede existir fuera de la exportación.

## Dentro de un sitio

Un sitio anfitrión puede editar `settings.mjs`: `backUrl` es un enlace relativo de regreso (por ejemplo `../../lab.html`; la herramienta rechaza otro origen) y `themeKey` es la clave de `localStorage` con la que el sitio guarda `light` o `dark`, para seguir su interruptor. Ambos van vacíos por defecto y la herramienta funciona sola siguiendo al dispositivo.

## Publicación y propinas opcionales

Publica juntos `index.html`, `audit.mjs`, `app.mjs`, `settings.mjs` y `styles.css` en una ruta estática versionada. Deja el ajuste de propinas vacío hasta verificar el enlace de pago. Un enlace HTTPS configurado y sin credenciales activa el botón. La revisión sigue siendo gratuita. La herramienta no depende de una cuenta, SDK de pagos, webhook ni analítica. Para revertir, restaura juntos los cinco archivos anteriores y el enlace.

## Verificación

Ejecuta `node --test --test-isolation=none web/tests/audit.test.mjs` con Node 24. Comprueba muestra, JSON no válido, entrada limpia, archivo, español y exportación. Activa la propina solo en una copia desechable para probar el estado visible.
