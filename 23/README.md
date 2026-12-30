# Clase 23 — Despliegue y Seguridad

Hoy no construimos una pantalla: **auditamos una API**. Cada ataque funciona de
verdad contra tu propia máquina, y después lo tapás con pocas líneas.

> Todo corre contra `http://localhost:3098`. No se ataca ningún sitio real. Las
> herramientas son la consola del navegador y `curl`, que ya usás.

## Las dos ideas

1. **La validación del front es cortesía, no seguridad.** El atacante nunca abre
   tu formulario: le habla directo a la API. Lo que protege es el servidor.
2. **CORS no protege tu API: protege al usuario** de que otro sitio use su sesión.

## La carpeta

| | |
| :--- | :--- |
| `proyecto-laboratorio/` | una API con **cuatro huecos** marcados `🕳️ HUECO`. Arrancás acá. |
| `solucion/` | la misma API con los huecos tapados. |
| `VERIFICACION.md` | los `curl` de cada ataque + la checklist. |

Es el proyecto de la **clase 19**: ya tiene todas las defensas escritas. En el
laboratorio están **apagadas**; la clase es prenderlas.

## Arrancar

```bash
cd proyecto-laboratorio
cp .env.example .env
npm install
npm run seed      # 3 usuarios · contraseña de todos: Password1
npm run dev       # http://localhost:3098
```

## Los cuatro ataques (detalle en VERIFICACION.md)

| | Ataque | Lo que lo tapa |
| :--- | :--- | :--- |
| 1 | Alta con `precio: -500` salteando el front | `express-validator` + `min` en el modelo |
| 2 | Una web ajena que lee tu API | `cors` con `origin` cerrado |
| 3 | Token de admin forjado con el secreto `"secret"` | secreto largo, fuera del repo |
| 4 | NoSQL injection en el login | bcrypt ya te salva; igual, validar el email |

## Ejercicio 1 · Auditá tu backend (el de hoy)

Corré `VERIFICACION.md` entero contra **tu propio proyecto** (el integrador o el
que estés manteniendo). La checklist tiene 6 puntos. **Cada "no" es una línea
para arreglar en tu backend.**

## Ejercicio 2 · Desplegá tu API con base de datos en la nube

> Este es el ejercicio del apunte oficial de la clase. El deploy ya lo vimos;
> queda como práctica para dejar tu API publicada de punta a punta.

1. Creá un cluster M0 en MongoDB Atlas, un usuario de base de datos, y copiá la
   URI de conexión.
2. Reorganizá tu proyecto Express con la carpeta `api/` y el archivo
   `vercel.json`.
3. Configurá CORS para que solo permita tu frontend real (o `localhost` en
   desarrollo).
4. Desplegá en Vercel, cargando `MONGO_URI` y `JWT_SECRET` como variables de
   entorno del proyecto.
5. Probá un endpoint real desde la URL desplegada y revisá los logs si algo
   falla.
