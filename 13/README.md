# Clase 13 — Multer y Storage

Hasta hoy la API mandaba y recibía **texto**. Un producto necesita una foto, y
una foto no es texto.

## Qué hay acá

| | Qué es |
| :--- | :--- |
| [../12/tienda-api/](../12/tienda-api) | **el proyecto**: es el único que avanza de clase en clase, y vive en la carpeta 12 |
| [../12/tienda-api/LEEME.md](../12/tienda-api/LEEME.md) | **empezá por acá**: cómo arrancar y qué funciona |
| [../12/tienda-api/consigna.md](../12/tienda-api/consigna.md) | el ejercicio |
| [subir-imagenes/](subir-imagenes) | **el kit para tu propio proyecto**: 5 archivos genéricos + guía de 4 pasos |
| [subir-imagenes/LEEME.md](subir-imagenes/LEEME.md) | cómo enchufarlo, los errores, y el repaso de por qué está armado así |

## Arrancar

```powershell
cd ..\12\tienda-api
```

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

## El problema de hoy, en dos frases

Todo lo que mandaste por `req.body` es **JSON**: texto estructurado. Un archivo
es **binario**, viaja como `multipart/form-data`, y `express.json()` no lo sabe
leer.

Hoy `req.body` llega **`undefined`** en un POST con archivo. No falta
configuración: **falta un middleware.**

## La idea de hoy, en un dibujo

```
   POST multipart
        │
        ▼
   [ Multer ]  ─────► deja el ARCHIVO en req.file
        │              y los campos de texto en req.body
        ▼
   [ controller ] ──► [ service ] ──┬──► el STORAGE   el archivo
                                    │                (devuelve una URL)
                                    └──► Mongo        la URL
```

**Dos destinos distintos para una sola petición.** Eso es lo nuevo.

## Lo que hay que entender

**La base NO guarda la imagen: guarda la URL.** Y eso no es un detalle:

- un documento de Mongo no puede pasar de **16 MB**;
- cada vez que pidieras un producto te traerías la imagen entera;
- y una base **no sabe servir archivos por HTTP**: no hay forma de poner eso en
  un `<img src="...">`.

## ⭐ Y la idea que vale para cualquier proyecto

```
                   productoService
                         │
                "guardá esto y dame la URL"
                         │
                  imagen.service.js      ← el único que sabe QUIÉN guarda
                 ╱        │        ╲
      storage/local   storage/supabase   storage/firebase
        (el disco)       (la nube)         (la nube)
```

Los tres hacen lo mismo de formas distintas, así que **les ponemos la misma
forma por fuera**: `subir(file)` y `borrar(url)`. Son tres cajas que entran en el
mismo agujero, y el `productoService` **nunca se entera** de quién guardó.

Cambiar de proveedor pasa a ser **una línea del `.env`**:

```
STORAGE=local   →   STORAGE=supabase
```

## Los códigos de hoy

| | Cuándo |
| :-- | :--- |
| **400** | el archivo no es una imagen, pesa demasiado, o el campo tiene otro nombre |
| **409** | el `codigo` ya existe · ⚠️ y acá hay que **borrar la imagen que ya se subió** |
| **502** | el storage falló. No es culpa tuya ni del cliente: es de un servicio del que dependemos |

## Las tres cosas para llevarse

1. **Un archivo no es JSON.** Viaja como `multipart/form-data` y hace falta
   Multer. Y en `req.body`, **todo llega como string**.
2. **Las imágenes no van en la base.** Van a un storage; en la base, la URL.
3. **Son dos lugares distintos y nadie los sincroniza por vos.** No hay
   `ON DELETE CASCADE`: si borrás el producto y no la imagen, la imagen queda
   para siempre.
