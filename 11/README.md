# Clase 11 — Express: rutas, controllers y services

La clase pasada el servidor tenía **todo en un archivo**. Hoy armamos una API de
tienda con **tres recursos** y cada uno en **tres capas**, de a uno por vez.

## Qué hay acá

| | Qué es |
| :--- | :--- |
| [tienda-api/](tienda-api) | el proyecto. Arranca con la portada y tres carpetas vacías |
| [tienda-api/LEEME.md](tienda-api/LEEME.md) | **empezá por acá**: cómo arrancar, el camino y los errores típicos |
| [tienda-api/consigna.md](tienda-api/consigna.md) | el ejercicio |

## Arrancar

```bash
cd tienda-api
npm install
npm run dev
```

Abrí <http://localhost:3000>: tiene que contestar la portada. Y para los datos:

```bash
npm run seed
```

Hace falta que **MongoDB esté corriendo**. En PowerShell:

```powershell
Get-Service MongoDB
```

## El camino de hoy

Tres recursos, uno por vez:

| Recurso | Qué trae de nuevo |
| :--- | :--- |
| **categoría** | nada — es el molde. Las tres capas de a una, despacio |
| **producto** | la referencia a categoría (`populate`) y una ruta fija |
| **usuario** | nada: es repetir el molde. Lo escribís vos |

Y para cada uno, las tres capas en el orden en que viaja una petición:

| | La pregunta que contesta | Carpeta |
| :-- | :--- | :--- |
| 1 · la **ruta** | ¿en qué URL y con qué método? | `src/routes/` |
| 2 · el **controller** | ¿qué le contesto, y con qué código? | `src/controllers/` |
| 3 · el **service** | ¿de dónde salen los datos y qué reglas hay? | `src/services/` |

### ⭐ La regla del día

**No escribas la capa siguiente hasta que la anterior conteste.** Después de cada
capa, pedí la URL y mirá qué devuelve.

> ⚠️ Hoy **no** hay manejo de errores: si mandás un dato inválido, la API
> devuelve un **500 con una página HTML**. No está roto — es el tema de la clase
> que viene.
