# Credenciales de Firebase — clase 21

Estas son las del **proyecto de la clase**. Sirven para hoy, para que todos
escribamos contra la misma base y nadie pierda la clase creando una cuenta.

> ⚠️ Para el ejercicio vas a crear **tu propio proyecto** y reemplazar estos
> valores por los tuyos. Estos son prestados.

---

## Qué hacer con esto

En `proyecto-api/`, copiá el archivo `.env.example` y llamalo `.env`. Después
pegale esto al final:

```
FIREBASE_API_KEY=AIzaSyAXVbJ0ZAkWiJsMilfjpfMv5w8X_tS_Ajw
FIREBASE_AUTH_DOMAIN=example-23-12.firebaseapp.com
FIREBASE_PROJECT_ID=example-23-12
FIREBASE_STORAGE_BUCKET=example-23-12.firebasestorage.app
FIREBASE_MESSAGING_SENDER_ID=193772273911
FIREBASE_APP_ID=1:193772273911:web:d75133ac73257847ed53f2
```

Tu `.env` completo tiene que quedar con **ocho** variables: las dos de Mongo que
ya tenías, más estas seis.

---

## De dónde salen estos seis valores

De la consola de Firebase, en:

**Configuración del proyecto → Tus apps → Configuración del SDK**

Ahí Google te muestra un objeto `firebaseConfig` en JavaScript. Los seis valores
son los mismos, con otro nombre:

| En la consola de Google | En tu `.env` |
|---|---|
| `apiKey` | `FIREBASE_API_KEY` |
| `authDomain` | `FIREBASE_AUTH_DOMAIN` |
| `projectId` | `FIREBASE_PROJECT_ID` |
| `storageBucket` | `FIREBASE_STORAGE_BUCKET` |
| `messagingSenderId` | `FIREBASE_MESSAGING_SENDER_ID` |
| `appId` | `FIREBASE_APP_ID` |

**Son exactamente los mismos seis nombres de la clase 13.** Un proyecto de
Firebase sirve para Storage y para Firestore a la vez, así que si tenías un
`.env` de aquella clase con valores puestos, te sirve tal cual.

---

## ¿Por qué estas claves están en un archivo público si son "credenciales"?

Buena pregunta, y la respuesta ya la dimos en la clase 13.

**La `apiKey` de Firebase no es una contraseña.** No es lo mismo que
`JWT_SECRET`. Firebase la diseñó para ponerla en el JavaScript de una página web,
donde cualquiera la puede ver con F12. Lo único que hace es **identificar al
proyecto**.

Entonces, ¿por qué igual va en `.env`?

1. Porque cada uno va a tener **su** proyecto, y así el mismo código anda en las
   30 máquinas sin editar un archivo.
2. Porque lo que de verdad protege los datos **no es esta clave**: son las
   **reglas de seguridad** de Firestore.
3. Porque la costumbre de no commitear credenciales se arma con las que no
   importan, para que te salga sola con las que sí.

**`.env` va en `.gitignore`. Siempre.** Fijate que ya está.

---

## Las reglas, que es lo que importa de verdad

Para la clase, el proyecto tiene las reglas abiertas:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

⚠️ `allow write: if true` significa que **cualquiera en internet con estas claves
puede escribir en la base**. Está bien para una clase y para un TP. **No está
bien en nada que quede publicado**: ahí la escritura se condiciona a
`request.auth != null`, que es el gancho con JWT que vimos en la clase 15.

Cuando crees tu propio proyecto para el ejercicio, Firestore te va a arrancar
**cerrado** y vas a tener que abrir las reglas vos. Si no, el primer `POST` falla
con `Missing or insufficient permissions`.

---

## Si algo no anda con las credenciales

| Síntoma | Qué pasó |
|---|---|
| El servidor arranca bien pero el primer `POST` falla | Alguno de los seis valores está mal copiado. **El error aparece recién en la primera operación**, no al arrancar: `initializeApp` no se conecta a nada |
| `Missing or insufficient permissions` | Las **reglas** están cerradas |
| `PERMISSION_DENIED on the service` y el request queda colgado | La base de Firestore **no está creada**. No es lo mismo que lo de arriba |
| `Firebase: Error (auth/invalid-api-key)` | Se coló un espacio o una comilla al pegar. En el `.env` los valores van **sin comillas** |
