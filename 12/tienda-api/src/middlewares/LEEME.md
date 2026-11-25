Esta carpeta se llena hoy, en clase.

Son cuatro archivos y ninguno pasa de 15 líneas:

| Archivo | Qué hace |
| :--- | :--- |
| `registrar.js` | loguea cada peticion de paso |
| `validar-id.js` | rechaza un `:id` que no tiene formato de ObjectId |
| `no-encontrado.js` | el 404 en JSON, para las rutas que no existen |
| `manejar-errores.js` | traduce los errores a codigos HTTP |

Y al final instalamos uno de verdad: `express-rate-limit`.
