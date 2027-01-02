# Cómo se arma esta web

La web se **genera** a partir de dos cosas:

| Archivo | Qué tiene | ¿Se edita? |
|---|---|---|
| `cliente.json` | Datos del cliente: precios, nombres de planes, WhatsApp, mail, Instagram, dirección, preguntas frecuentes (español e inglés), GA4, Turnstile y URL del formulario | **Sí** — acá se cambian los datos |
| `fuente/` | Plantillas: `index.html`, `data.js` (inglés) y `llms.txt` con marcas `{{...}}` | Sí, para cambiar diseño o textos fijos |
| `index.html`, `js/data.js`, `llms.txt` | **Resultado** del generador | **No** — se pisan cada vez que se genera |

## Cambiar un dato (ej.: un precio)

1. Editá `cliente.json` (ej.: `"precio": 55000`).
2. Generá (MAC o PC, en la carpeta del proyecto):

```bash
python3 generar.py && echo "✔ OK" || echo "✘ PARAR"
```

3. Revisá en local (`python3 -m http.server 8000` → http://localhost:8000) y hacé commit + push.

El precio se actualiza solo en: tarjeta, schema (Google), preguntas frecuentes, descripción "desde $…", inglés y `llms.txt`.

## Marcas disponibles en las plantillas

- `{{contacto.whatsapp}}`, `{{contacto.whatsapp_visible}}`, `{{contacto.email}}`, `{{contacto.instagram}}`
- `{{ubicacion.direccion}}`
- `{{planes.natacion.nombre}}`, `.titulo_card`, `.precio` ($50.000), `.precio_num` (50000), `.precio_en` (ARS 50,000) — igual para `triatlon` y `running`
- `{{precio_desde}}` / `{{precio_desde_en}}` (el plan más barato, se calcula solo)
- `{{sitio.dominio}}`, `{{sitio.ga4}}`, `{{sitio.turnstile_sitekey}}`, `{{sitio.url_consultas}}`
- Bloques: `{{FAQ_HTML}}`, `{{FAQ_SCHEMA}}`, `{{FAQ_EN}}` (salen de la lista `faq` de `cliente.json`)

Si una plantilla usa una marca que no existe en `cliente.json`, el generador frena con `✘ PARAR` y dice cuál es.

## Seguridad

`.htaccess` bloquea el acceso público a `fuente/`, `cliente.json`, `generar.py` y este archivo. `cliente.json` no tiene claves secretas (la Secret Key de Turnstile y el token de Telegram viven solo en el Apps Script).

## CSS
Los archivos de `css/` se editan como siempre, pero `generar.py` los mete adentro de `index.html` (carga más rápido).
**Después de tocar cualquier `css/`, correr `python3 generar.py`**: si no, el cambio no se ve.
