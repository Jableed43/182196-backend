# Ejercicio — las imágenes, de punta a punta

Hoy en clase llegamos a subir una imagen y guardar su URL. Ahora el resto.

## Parte 1 · Del disco a la nube · lo más importante

Cambiá **una sola línea** del `.env`:

```
STORAGE=local   →   STORAGE=supabase
```

Necesitás una cuenta de Supabase (gratis, **sin tarjeta**):

1. [supabase.com](https://supabase.com) → **New project**
2. **Storage → New bucket** → nombre `productos` → ⚠️ marcar **Public bucket**
3. **Project Settings → Data API** → copiar el **Project URL**
4. **Project Settings → API Keys → Secret keys** → *Reveal* → la `sb_secret_...`

Y en el `.env` (**valores pelados: sin comillas y sin comas**):

```
STORAGE=supabase
CARPETA_IMAGENES=productos
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_KEY=sb_secret_...
```

**Lo que hay que entregar es una respuesta, no código:** ¿qué archivos del
proyecto tuviste que tocar, además del `.env`?

> 🔒 El `.env` **no se commitea**. Si se te escapa una clave a un repo público,
> hay bots que escanean GitHub buscando exactamente eso.

## Parte 2 · Cambiar la imagen

Hacé que el `PATCH /api/productos/:id` con una imagen nueva **borre la
anterior**.

Verificalo en el panel de Supabase (o en la carpeta `uploads/` si seguís con
`local`): después del PATCH tiene que quedar **un solo archivo**, no dos.

> 💡 Pensá el orden: ¿subís la nueva y después borrás la vieja, o al revés? Una
> de las dos deja el producto sin ninguna imagen si falla la subida.

## Parte 3 · Borrar el producto

Que el `DELETE /api/productos/:id` **se lleve también la imagen**.

> Acordate: no hay `ON DELETE CASCADE`. El storage ni sabe que Mongo existe.

## Parte 4 · Una ruta nueva

`GET /api/productos/sin-imagen` — los que tienen `imagen: null`.

⚠️ Es una **ruta fija**: cuidado con el orden contra `/:id`.

## Extra 1 · Leer el tercer adaptador

En clase escribimos `storage/local.js` y `storage/supabase.js`. Buscá en la
documentación de **Firebase Storage** cómo serían `subir` y `borrar` con
`ref()`, `uploadBytes()`, `getDownloadURL()` y `deleteObject()`.

**La pregunta a contestar:** ¿por qué el de Supabase tiene dos
`if (error) throw error` y el de Firebase no necesita ninguno?

## Extra 2 · Varias imágenes

Aceptar hasta 3 por producto: `subida.array("imagenes", 3)` y
`imagenes: [String]` en el schema.

**La pregunta:** ¿qué pasa con `borrar()`?

---

## Cómo saber que está bien

| Probá | Tiene que pasar |
| :--- | :--- |
| crear **con** imagen | **201**, y `imagen` tiene una URL |
| abrir esa URL en el navegador | **se ve la imagen** |
| crear **sin** imagen | **201** igual, `imagen: null` |
| subir un `.txt` o un PDF | **400** · *"Solo se aceptan imágenes"* |
| subir algo de más de 5 MB | **400** · no un 500 |
| mandar el campo `foto` | **400**, y te dice qué campo mandaste |
| repetir el `codigo` **con** imagen | **409**, y **no** quedó una imagen de más |
| cambiar la imagen | la URL cambia y **la vieja desaparece** |
| borrar el producto | **204**, y su imagen desaparece |

## Si algo no anda

| Pasa esto | Es esto |
| :--- | :--- |
| `El nombre es obligatorio` y sí lo mandaste | falta `subida.single("imagen")` en la ruta, o mandaste JSON en vez de form-data |
| `req.file` es `undefined` | el campo del form-data no se llama `imagen` |
| **400 diciendo que no pongas el Content-Type** | justamente eso: borrá ese header en Postman |
| `supabaseUrl is required` | faltan `SUPABASE_URL` / `SUPABASE_KEY` en el `.env` |
| `404 Not Found` del bucket | los valores del `.env` quedaron **con comillas**, o el bucket no existe |
| `new row violates row-level security policy` | estás usando la clave publicable. Va la `sb_secret_` |
| sube bien pero **la URL no abre** | el bucket quedó **privado**: Storage → Make public |
| con `STORAGE=local`, la URL da 404 | falta `express.static` en el `index.js` |
| borraste la imagen y la URL **todavía la muestra** | es el CDN, que la cacheó. En el bucket ya no está |
| el navegador **descarga** la imagen en vez de mostrarla | falta `contentType: file.mimetype` |
