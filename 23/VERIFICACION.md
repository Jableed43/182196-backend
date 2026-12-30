# VERIFICACION.md — los cuatro ataques, listos para pegar

> Contra tu API en `http://localhost:3098`. No se ataca ningún sitio real.
> Primero corré cada uno contra el `laboratorio/`, después contra TU proyecto.
> Ajustá el puerto y los nombres de ruta si tu API usa otros.

Antes de empezar, conseguí un token de admin **legítimo** (para los ataques que
necesitan uno):

```bash
TOKEN=$(curl -s -X POST http://localhost:3098/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"sofia.martinez@email.com","password":"Password1"}' \
  | node -e "process.stdin.on('data',d=>console.log(JSON.parse(d).accessToken))")
echo $TOKEN
```

---

## Ataque 1 · Precio negativo (validación que falta)

```bash
curl -i -X POST http://localhost:3098/api/productos \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"codigo":"HACK-1","nombre":"Producto regalado","precio":-500,"stock":1}'
```

- 🕳️ **Con el hueco**: `201 Created`. Producto a -500 guardado.
- ✅ **Tapado** (validator + `min:0`): `400`, "Datos inválidos".

> En lugar de este `curl` podés usar **Copy as cURL** desde la pestaña Network
> del navegador sobre un alta real, y cambiarle el precio. Es la demo del
> bloque 0.

---

## Ataque 2 · CORS abierto

Rápido, por header:

```bash
curl -s -D - -o /dev/null http://localhost:3098/api/productos \
  -H "Origin: http://sitio-cualquiera.test" | grep -i access-control-allow
```

- 🕳️ **Con el hueco**: `Access-Control-Allow-Origin: *`.
- ✅ **Tapado**: no aparece el header para ese origen (el navegador bloquea).

Demo visual — guardá esto como `atacante.html` y abrilo servido en otro puerto
(`npx serve` o Live Server):

```html
<!doctype html>
<script>
  fetch("http://localhost:3098/api/productos")
    .then((r) => r.json())
    .then((d) => (document.body.innerText = "ROBE " + d.length + " productos de otra API"))
    .catch((e) => (document.body.innerText = "CORS me bloqueo: " + e));
</script>
```

Con `cors()` abierto, la página ajena lee tus datos. Con `origin` cerrado, el
navegador la frena.

---

## Ataque 3 · Token forjado con el secreto conocido

**Sin login, sin cuenta.** Solo hace falta saber que el secreto es `"secret"`:

```bash
FORGED=$(node -e "import('jsonwebtoken').then(m=>console.log(m.default.sign({id:'000000000000000000000000',email:'intruso@fake.test',rol:'admin'},'secret',{expiresIn:'2h'})))")

curl -i -X POST http://localhost:3098/api/productos \
  -H "Authorization: Bearer $FORGED" \
  -H "Content-Type: application/json" \
  -d '{"codigo":"FORJ-1","nombre":"Entre sin cuenta","precio":1,"stock":1}'
```

- 🕳️ **Con el hueco** (`JWT_SECRET="secret"`): `201`. Sos admin sin existir.
- ✅ **Tapado** (secreto largo y aleatorio): `401`, firma inválida.

> El `node -e` usa el `jsonwebtoken` que ya está en `node_modules`. Corré el
> comando desde la carpeta del proyecto.

---

## Ataque 4 · NoSQL injection en el login

```bash
curl -i -X POST http://localhost:3098/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":{"$ne":null},"password":"loquesea"}'
```

- 🕳️ **Con el hueco** (login sin validar): `401`. La inyección saltea la
  búsqueda del email, pero **bcrypt frena el login**. Ese es el punto: estás a
  salvo por hashear, no por validar.
- Si además mandás `"password":{"$ne":null}` → `500`: bcrypt revienta con un
  objeto. Sin validar, además de inseguro, se cae.
- ✅ **Tapado** (`validarLogin` con `.isEmail()`): `400` antes de tocar la base.

---

## La checklist, para marcar sobre tu proyecto

| | Chequeo | ¿Pasa? |
| :--- | :--- | :---: |
| 1 | El POST rechaza un precio negativo (ataque 1 → 400) | |
| 2 | CORS no responde `*` a un origen ajeno (ataque 2) | |
| 3 | El token forjado con `"secret"` no entra (ataque 3 → 401) | |
| 4 | El login valida el tipo del email (ataque 4 → 400) | |
| 5 | Hay rate limit en el login (muchos POST seguidos → 429) | |
| 6 | El login responde igual exista o no el email (siempre 401) | |

Cada "no" es una línea para arreglar en tu backend.
