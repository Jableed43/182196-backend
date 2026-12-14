// =====================================================================
//  Las lineas que van en tu src/index.js del BACKEND
//
//      npm install cors
// =====================================================================

import cors from "cors";

// ⚠️⚠️ ARRIBA DE TODO. Antes de las rutas, antes de proteger,
//      antes del limitador. Si va abajo, segui con el mismo error.
app.use(cors({
    origin: process.env.CORS_ORIGEN?.split(",") || "http://localhost:5173",
    credentials: true
}));

// ... y recien despues el resto
// app.use(express.json());
// app.use("/api/productos", productoRoutes);


// =====================================================================
//  Y en tu .env:
//
//      CORS_ORIGEN=http://localhost:5173
//
//  En produccion, los dos separados por coma:
//
//      CORS_ORIGEN=http://localhost:5173,https://mi-front.vercel.app
//
//  ---------------------------------------------------------------------
//  ⚠️ NO PONGAS origin: "*"
//
//  Va a andar, y es lo primero que vas a encontrar buscando el error.
//  Significa "cualquier pagina de internet puede llamar a mi API", y
//  ademas es incompatible con credentials: true.
//
//  Pone los origenes que realmente usas. Son dos.
//
//  ---------------------------------------------------------------------
//  ⭐ POR QUE ARRIBA DE TODO
//
//  El navegador manda un pedido OPTIONS (el "preflight") antes del
//  pedido real, para preguntar si tiene permiso. El paquete `cors` lo
//  contesta solo.
//
//  Pero si pusiste `cors` DESPUES de una ruta protegida, el OPTIONS se
//  come un 401 y el pedido real nunca sale. Y en el front ves un error
//  de CORS que no tiene nada que ver con lo que estas mirando.
// =====================================================================
