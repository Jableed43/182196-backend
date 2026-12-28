// =====================================================================
//  src/config/firebase.js — la conexion a Firestore
// =====================================================================
//  Es el mismo papel que cumple db.js con Mongo: inicializar UNA vez y
//  exportar el objeto que usa todo el proyecto.
//
//     db.js       ->  mongoose.connect(...)  ->  los modelos
//     firebase.js ->  initializeApp(...)     ->  dbFirebase
//
//  Ojo con la diferencia: Mongoose se conecta y despues vos usas los
//  modelos. Aca no hay modelos. `dbFirebase` es el objeto que le vas a
//  pasar a cada funcion de Firestore, una por una.
// =====================================================================

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

import {
    FIREBASE_API_KEY,
    FIREBASE_AUTH_DOMAIN,
    FIREBASE_PROJECT_ID,
    FIREBASE_STORAGE_BUCKET,
    FIREBASE_MESSAGING_SENDER_ID,
    FIREBASE_APP_ID,
} from "./config.js";


const firebaseConfig = {
    apiKey: FIREBASE_API_KEY,
    authDomain: FIREBASE_AUTH_DOMAIN,
    projectId: FIREBASE_PROJECT_ID,
    storageBucket: FIREBASE_STORAGE_BUCKET,
    messagingSenderId: FIREBASE_MESSAGING_SENDER_ID,
    appId: FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);

export const dbFirebase = getFirestore(app);


// =====================================================================
//  ⭐ ESTO NO SE CONECTA A NADA TODAVIA
//
//  initializeApp() no abre ninguna conexion: arma un objeto de
//  configuracion y nada mas. Por eso el servidor arranca igual aunque
//  las credenciales esten mal.
//
//  El error no lo vas a ver al levantar el servidor: lo vas a ver en la
//  PRIMERA operacion contra Firestore. Es al reves de Mongo, que falla
//  al arrancar si no puede conectarse.
// =====================================================================
