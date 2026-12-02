# Housekeeping browser tool

[View the desktop example / Ver el ejemplo de escritorio](desktop-preview.png)

Léame completo en español: [docs/es/web-README.md](../docs/es/web-README.md).

From this checkout run `python -m http.server 8100 --bind 127.0.0.1 --directory web`. On Windows, use `py -3` if needed. Open `http://127.0.0.1:8100/` and select **Try an example**. Expect a duplicate, an absent reference and a dependency loop. Switch to Spanish and export the results. Stop the server with Ctrl+C when done.

## Input / Entrada

Paste or open a UTF-8 JSON array with up to 500 records and 2 MB. Each needs string `id` and `title`. Add a string `outcome` and optional arrays of ticket IDs under `depends_on`, `blocks`, or `related`. See the [ticket guidelines](../Ticket-management/README.md) for interpreting the findings. The browser neither updates your tracker nor saves your input between visits. Findings are advisory. A missing reference can exist outside the supplied export.

Pega o abre un arreglo JSON UTF-8 de hasta 500 entradas y 2 MB. Cada registro necesita `id` y `title` de texto. Añade `outcome` y listas opcionales de IDs en `depends_on`, `blocks` o `related`. Consulta las [pautas de tickets](../Ticket-management/README.md) para interpretar hallazgos. El navegador no actualiza el gestor ni conserva la entrada entre visitas. Los hallazgos son sugerencias. Una referencia ausente puede existir fuera de la exportación.

## Embedding in a site / Dentro de un sitio

A host site can edit `settings.mjs`: `backUrl` is a relative link back to the site (for example `../../lab.html`; the tool refuses any other origin) and `themeKey` is the `localStorage` key under which the site saves `light` or `dark`, so the page follows the site's switch. Both are empty by default and the tool then stands alone and follows the device.

Un sitio anfitrión puede editar `settings.mjs`: `backUrl` es un enlace relativo de regreso (por ejemplo `../../lab.html`; la herramienta rechaza otro origen) y `themeKey` es la clave de `localStorage` con la que el sitio guarda `light` o `dark`, para seguir su interruptor. Ambos van vacíos por defecto y la herramienta funciona sola siguiendo al dispositivo.

## Release and optional tips / Publicación y propinas opcionales

Deploy `index.html`, `audit.mjs`, `app.mjs`, `settings.mjs` and `styles.css` together at a versioned static path. Keep the default tip setting empty until the maintainer has verified their checkout link. A configured, credential-free HTTPS link enables the tip button. The review remains free whether the button is present or used. The tool uses no account, payment SDK, webhook or analytics. Roll back by restoring the previous five-file release and its link together.

Publica juntos `index.html`, `audit.mjs`, `app.mjs`, `settings.mjs` y `styles.css` en una ruta estática versionada. Deja el ajuste de propinas vacío hasta verificar el enlace de pago. Un enlace HTTPS configurado y sin credenciales activa el botón. La revisión sigue siendo gratuita. La herramienta no depende de una cuenta, SDK de pagos, webhook ni analítica. Para revertir, restaura juntos los cinco archivos anteriores y el enlace.

## Verify / Verificación

Run `node --test --test-isolation=none web/tests/audit.test.mjs` with Node 24. Verify the sample, invalid JSON, clean input, file upload, Spanish and export from the browser. Turn the tip setting on only in a disposable copy when testing the enabled state.

Ejecuta `node --test --test-isolation=none web/tests/audit.test.mjs` con Node 24. Comprueba muestra, JSON no válido, entrada limpia, archivo, español y exportación. Activa la propina solo en una copia desechable para probar el estado visible.
