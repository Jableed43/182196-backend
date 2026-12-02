# Subir imágenes — kit para enchufar en tu proyecto

Esto no es la tienda. Son **cinco archivos que no saben nada de tu proyecto**: reciben un archivo y devuelven una URL. Los copiás, tocás cuatro cosas, y funciona con el recurso que tengas (productos, libros, usuarios, lo que sea).

```
subir-imagenes/
├── subir-imagen.js        el middleware de Multer
├── imagen.service.js      ⭐ el que elige dónde guardar
├── nombre-unico.js        el nombre del archivo
└── storage/
    ├── local.js           adaptador: el disco de tu máquina
    └── supabase.js        adaptador: la nube
```

Arrancá con `local`. Anda sin cuenta, sin claves y sin internet, y el flujo es **exactamente el mismo** que con Supabase. Cuando funcione, cambiás una línea del `.env` y ya estás en la nube.

---

## Los 4 pasos

### 1 · Copiar los archivos

```
tu-proyecto/src/middlewares/subir-imagen.js     ← subir-imagen.js
tu-proyecto/src/services/imagen.service.js      ← imagen.service.js
tu-proyecto/src/services/nombre-unico.js        ← nombre-unico.js
tu-proyecto/src/services/storage/local.js       ← storage/local.js
tu-proyecto/src/services/storage/supabase.js    ← storage/supabase.js
```

Lo importante es que `imagen.service.js`, `nombre-unico.js` y la carpeta `storage/` queden **juntos**: se buscan entre ellos con rutas relativas.

```bash
npm install multer
```

Tu `package.json` tiene que tener `"type": "module"`. Si ya venís usando `import`, ya lo tiene.

### 2 · Agregar las variables al `.env`

```
STORAGE=local
CARPETA_IMAGENES=uploads
API_URL=http://localhost:3000
```

Las tres tienen valor por defecto, así que podés no poner ninguna y anda igual. Conviene escribirlas: cuando pases a Supabase, el cambio se ve en un solo lugar.

Y una línea en tu `index.js`, **solo para el adaptador local**:

```js
const CARPETA_IMAGENES = process.env.CARPETA_IMAGENES || "uploads";

if ((process.env.STORAGE || "local") === "local") {
    app.use(`/${CARPETA_IMAGENES}`, express.static(CARPETA_IMAGENES));
}
```

Sin esa línea el archivo se guarda bien pero la URL da **404**: está en el disco y nadie lo publica.

### 3 · Dos líneas en tu ruta

```js
import { subida } from "../middlewares/subir-imagen.js";

router.post("/", subida.single("imagen"), controller.crear);
router.patch("/:id", validarId, subida.single("imagen"), controller.actualizar);
```

El texto de `.single("imagen")` es **el nombre del campo del formulario**. Tiene que coincidir exacto con lo que manda el cliente.

En el PATCH, `validarId` va **antes**: si el id es inválido, no tiene sentido recibir 5 MB para después tirarlos.

### 4 · Tocar tu controller y tu service

El controller le pasa `req.file` al service. Es el único cambio:

```js
export const crear = async (req, res) => {
    const registro = await miService.crear(req.body, req.file);   // ← req.file
    res.status(201).json(registro);
};

export const actualizar = async (req, res) => {
    const registro = await miService.actualizar(req.params.id, req.body, req.file);
    if (!registro) return res.status(404).json({ error: "No existe" });
    res.status(200).json(registro);
};
```

Y el service usa el `imagenService`. Cambiá `MiModelo` por el tuyo:

```js
import * as imagenService from "./imagen.service.js";

export const crear = async (datos, archivo) => {

    const imagen = await imagenService.subir(archivo);

    try {
        return await MiModelo.create({ ...datos, imagen });
    } catch (error) {
        await imagenService.borrar(imagen);   // ⭐ deshacer lo que quedó a medias
        throw error;
    }
};


export const actualizar = async (id, datos, archivo) => {

    if (archivo) {
        const anterior = await MiModelo.findById(id);

        if (!anterior) return null;

        datos.imagen = await imagenService.subir(archivo);

        await imagenService.borrar(anterior.imagen);   // la vieja ya no la necesita nadie
    }

    return await MiModelo.findByIdAndUpdate(id, datos, {
        returnDocument: "after",
        runValidators: true
    });
};
```

Y el campo en tu schema:

```js
imagen: {
    type: String,
    default: null,
    trim: true
}
```

Guardamos **la URL**, no el archivo. La base nunca se entera de dónde está la imagen.

---

## Los errores

Agregá estos dos `if` a tu manejador de errores, antes del 500 final:

```js
if (error.name === "MulterError") {

    const mensajes = {
        LIMIT_FILE_SIZE:       "El archivo es demasiado grande (máximo 5 MB)",
        LIMIT_UNEXPECTED_FILE: `No esperábamos un archivo en el campo "${error.field}"`,
        LIMIT_FILE_COUNT:      "Demasiados archivos"
    };

    return res.status(400).json({
        error: mensajes[error.code] || "Error al procesar el archivo",
        codigo: error.code
    });
}

if (error.message?.includes("Boundary not found")) {
    return res.status(400).json({
        error: "No pongas el header Content-Type a mano: dejá que el cliente lo arme"
    });
}
```

El segundo parece raro y es **el error que más les pasa a todos** en Postman. No llega como `MulterError`: llega como un `Error` común, sin `code`, así que si no lo atajás por el mensaje te cae en el 500.

El filtro de tipo de archivo no necesita nada: el middleware le pone `name = "ReglaDeNegocio"` al error, y tu manejador ya lo convierte en 400.

---

## Probarlo

```bash
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST http://localhost:3000/api/productos -F "codigo=IMG-001" -F "nombre=Con foto" -F "precio=1000" -F "imagen=@foto.jpg"
```

Cambiá `productos` y los campos por los de tu recurso. Para crear una imagen de prueba:

```bash
head -c 2048 /dev/urandom > foto.jpg
```

| qué pruebo | qué espero |
|---|---|
| POST con imagen | **201**, y el campo `imagen` con una URL |
| abrir esa URL en el navegador | se ve la imagen |
| POST sin imagen | **201**, y `imagen: null` |
| subir un `.txt` | **400** `Solo se aceptan imagenes` |
| subir algo de más de 5 MB | **400** `LIMIT_FILE_SIZE` |
| escribir mal el nombre del campo | **400** `LIMIT_UNEXPECTED_FILE` |
| PATCH con otra imagen | URL nueva, y el archivo viejo ya no está |

Para el de 5 MB: `head -c 6291456 /dev/urandom > grande.jpg`

---

## Cuando algo no anda

| síntoma | causa | solución |
|---|---|---|
| `Cannot read properties of undefined` | `express.json()` no entiende multipart: `req.body` llega `undefined` | falta `subida.single("...")` en esa ruta |
| `Multipart: Boundary not found` | pusiste el header `Content-Type` a mano en Postman | borralo: Postman lo arma solo, con el boundary |
| 400 `LIMIT_UNEXPECTED_FILE` | el nombre del campo no coincide | mirá el `.single("...")` y el campo del cliente |
| 201 pero `imagen: null` | el `req.file` no llega al service | el controller tiene que pasarlo: `crear(req.body, req.file)` |
| la URL da **404** | falta `express.static` | el paso 2 |
| `path is not defined` | falta un import en el adaptador | `import path from "node:path"` |
| `HTTP 000` en curl | el archivo que pusiste con `@` no existe | curl ni mandó la petición. Sacá el `-s` y te lo dice |
| `STORAGE="..." no existe` | escribiste mal el valor | `local` o `supabase`, nada más |
| `supabaseUrl is required` al arrancar | `STORAGE=supabase` sin las claves | poné las claves, o volvé a `STORAGE=local` |
| `new row violates row-level security policy` | usaste la clave publicable | va la **secreta** (`sb_secret_...`) |
| la URL de Supabase existe pero no abre | el bucket no es público | marcá "Public bucket" en el panel |

---

## Pasar a Supabase

```bash
npm install @supabase/supabase-js
```

En el panel de Supabase:

1. **Storage → New bucket** → el nombre que pongas en `CARPETA_IMAGENES` → marcá **Public bucket**.
2. **Project Settings → API keys** → copiá la clave **secreta** (`sb_secret_...`) y la URL del proyecto.

En el `.env`:

```
STORAGE=supabase
CARPETA_IMAGENES=imagenes
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_KEY=sb_secret_xxxxx
```

Eso es todo. **No se toca ni una línea de tu código.** Ese es el punto de todo esto.

> ⚠️ La clave secreta no va al front ni al repositorio. Asegurate de que `.env` esté en tu `.gitignore`.

---

## Repaso: por qué está armado así

Son cuatro ideas, y las cuatro ya las vimos en otras clases.

**1 · `express.json()` no lee archivos.** Un formulario con archivo se manda como `multipart/form-data`. `express.json()` solo entiende JSON, así que `req.body` llega `undefined`. Quien lee el multipart es Multer. Por eso el middleware **es obligatorio** en esa ruta: sin él no llega ni el texto.

**2 · En un multipart todo llega como texto.** `precio` es `"1000"`, no `1000`. Mongoose lo convierte porque tu schema dice `Number` — pero esa conversión la está haciendo otro, no vos. Un checkbox llega `"on"` y un campo vacío llega `""`.

**3 · El adaptador.** `imagen.service.js` es el único archivo que sabe quién guarda. Los adaptadores tienen **la misma forma** (`subir`, `borrar`), así que son intercambiables. Tu service pide "guardá esto y dame la URL" y no se entera de nada más. Es el mismo movimiento que hacer que los controllers no sepan de Mongoose.

**4 · Compensar.** Si la imagen se sube pero el registro falla (un `codigo` repetido, por ejemplo), la imagen queda huérfana en el storage. Son dos sistemas distintos: no hay transacción que los cubra a los dos. Entonces lo deshacemos a mano, en el `catch`. Es el mismo movimiento que devolver el stock cuando se cae un pedido.

Y una decisión que vale la pena mirar dos veces: **`borrar()` se traga el error y `subir()` no.** Si no se pudo subir, el error sigue viaje: no queremos un registro con una imagen que no existe. Si no se pudo borrar una imagen vieja, el registro igual se guardó bien, y que falle la limpieza no puede romperle la operación al usuario.

> Un archivo huérfano es molesto. Un registro que no se puede borrar es un bug. Elegimos el problema chico.
