# Empezá por acá

Este es el proyecto de la clase 12 **con los cabos sueltos ya cerrados**. Si el
tuyo quedó andando, seguí con el tuyo: este está para quien faltó o se perdió.

## Arrancar

```powershell
npm install
```

```powershell
Copy-Item .env.example .env
```

```powershell
npm run seed
```

```powershell
npm run dev
```

Tiene que decir `🚀 Tienda escuchando en http://localhost:3000`.

## Qué ya funciona

| Probá | Da |
| :--- | :--- |
| `GET /api/productos` | los 8 productos, cada uno con `"imagen": null` |
| `GET /api/productos/sin-stock` | la webcam |
| `GET /api/productos/abc` | **400** · lo frena `validarId` |
| `GET /api/usuarios` | **404 en JSON** · lo contesta `noEncontrado` |
| `GET /api/categorias` | las 5 categorías |

## Lo que se cerró de la clase pasada

| | Dónde |
| :--- | :--- |
| el campo `imagen` (era un `{}` vacío) | `models/producto.js` |
| `no-encontrado.js`, escrito y montado | `middlewares/` + `index.js` |
| `validarId` en las 3 rutas con `:id` | `routes/producto.routes.js` |
| `error.name = "ReglaDeNegocio"` | `services/producto.service.js` |
| el limitador de 20 a 100 | `middlewares/limitador.js` |
| las variables del storage | `config/config.js` + `.env.example` |

## ⭐ El problema de hoy

Mandá un POST con un archivo (en Postman: Body → **form-data**, y la clave
`imagen` de tipo **File**). O desde la terminal:

```powershell
curl.exe -s -X POST http://localhost:3000/api/productos -F "codigo=IMG-1" -F "nombre=Con foto" -F "precio=1000"
```

Da **500**, y en la consola del servidor:

```
TypeError ---- Cannot read properties of undefined (reading 'categoria')
```

**`req.body` llega `undefined`.** `express.json()` solo entiende JSON; un
`multipart/form-data` le pasa de largo y nadie lo parsea.

> No falta configuración: **falta un middleware.** Eso es la clase de hoy.

## Lo que vamos a escribir

| Archivo | Para qué |
| :--- | :--- |
| `middlewares/subir-imagen.js` | Multer: recibe el archivo y lo deja en `req.file` |
| `services/storage/nombre-unico.js` | con qué nombre se guarda |
| `services/storage/local.js` | el primer storage: el disco |
| `services/imagen.service.js` | ⭐ el que **elige** dónde guardar |
| `services/storage/supabase.js` | el mismo flujo, en la nube |

Más dos `if` en `manejar-errores.js` y un `try/catch` en
`services/producto.service.js`.

## ⚠️ Dos cosas que te van a morder en Postman

1. **El campo se tiene que llamar `imagen`.** Si le ponés `foto`, el error te lo
   va a decir.
2. **No agregues el header `Content-Type` a mano.** Postman lo arma solo y le
   pone la frontera del multipart. Si lo escribís vos, va sin frontera y el back
   no puede leer nada.
