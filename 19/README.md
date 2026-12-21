# Clase 19 — Olvidé mi contraseña

Un usuario se olvidó la contraseña. **No se la podemos mandar**: está hasheada y eso
no se puede dar vuelta. Lo que se hace es mandarle un **link con un token**, y que él
elija una nueva.

**Las dos ideas para llevarse:**

1. Un **token de un solo uso y con vencimiento**. No es un JWT: es un número al azar
   guardado en la base. Sirve una vez, y después se borra.
2. **`useSearchParams`**: leer de la URL lo que viene después del `?`.

> ⚠️ **Hoy no se manda ningún email de verdad.** El link se imprime en la **consola
> del servidor**. Es una sola línea de diferencia con el envío real, y está marcada
> en el código.

---

## Qué hay acá

| | |
|---|---|
| `proyecto-react/` | ⭐ **acá trabajás.** Es como terminó la clase pasada |
| `archivos-sueltos/` | los 4 archivos del front, para copiar uno por uno |
| `backend/` | los archivos del back que se tocan, completos |
| `solucion/` | el `src/` del front con todo hecho |

Para arrancar:

```powershell
cd proyecto-react
npm install
npm run dev
```

Y la API, en otra terminal, como siempre.

---

## Lo que viene escrito

No todo se escribe en clase. Esto ya está hecho porque **no tiene nada nuevo**:

| | Por qué |
|---|---|
| `resetToken` y `resetTokenExpira` en el modelo | dos campos de un schema |
| `validarOlvidePassword` y `validarResetPassword` | las mismas cadenas de la clase 14 |
| la clase `.aviso` en `App.css` | estilos |

---

## Los pasos

### Backend

1. **`services/auth.service.js`** → `pedirReset`: busca el usuario, genera el token
   con `crypto.randomBytes(32)`, le pone 15 minutos de vida, y **arma el link con la
   URL del front**. Si el email no existe, no pasa nada — pero la respuesta es la misma.
2. **`services/auth.service.js`** → `resetearPassword`: busca por token **y** por
   `resetTokenExpira: { $gt: Date.now() }`, hashea la contraseña nueva, y **borra el
   token**.
3. **`controllers/auth.controller.js`**: los dos handlers. Iguales a los demás.
4. **`routes/auth.routes.js`**: las dos rutas, **sin `proteger`**. El que olvidó la
   contraseña no puede loguearse: lo que hace de llave es el token del link.
5. **`.env`**: agregá `FRONTEND_URL=http://localhost:5173`.

### Frontend

6. **`hooks/useResetearPassword.jsx`**: es `useCrearProducto` con otra URL y JSON en
   vez de `FormData`.
7. **`pages/ResetPassword.jsx`**: acá va `useSearchParams`. Ojo: el `if (!token)` va
   **después** de los hooks.
8. **`hooks/usePedirReset.jsx`** y **`pages/OlvideMiPassword.jsx`**: el formulario que
   pide el link. `OlvideMiPassword` es `Login.jsx` con un campo en vez de dos.
9. **`main.jsx`**: las dos rutas. **Sin `:parametro`** — el token no va en la ruta.
   Y el link en `Login.jsx`.

---

## Cómo sabés que anda

| Probá | Tiene que pasar |
|---|---|
| pedir el link con tu email | aparece en la **consola del servidor**, no en el navegador |
| pedirlo con un email inventado | **el mismo mensaje**, y ningún link |
| entrar a `/reset-password` sin `?token=` | *"Link invalido"* |
| pegar el link y poner `corta` | los tres mensajes del validator |
| poner `Nueva1234` | *"Listo"* |
| **volver a usar el mismo link** | *"El link no sirve o ya vencio"* |
| entrar con la contraseña nueva | entrás |
| entrar con la vieja | `401` |

---

## Si algo no anda

| Síntoma | Qué pasó |
|---|---|
| *"Rendered fewer hooks than expected"* | el `if (!token)` quedó **arriba** de los `useState` |
| el link dice `undefined/reset-password` | falta `FRONTEND_URL` en el `.env` de la API |
| el token no aparece nunca en la consola | el email no existe en la base, o lo escribiste con otra mayúscula |
| `Failed to fetch` | la API no está levantada, o `CORS_ORIGEN` no incluye el puerto de Vite |
| siempre *"El link no sirve"* | pediste el link **dos veces**: solo vale el último |

---

## Ejercicio

1. Lo que haya quedado del paso 8 y 9.
2. Que `pedirReset` no se pueda llamar 50 veces seguidas para el mismo email.
   Pista: el `limitador` de la clase 12, montado **solo en esa ruta**.
3. Un segundo campo en `ResetPassword` para confirmar la contraseña, y avisar si no
   coinciden. **Sin tocar el back.**
