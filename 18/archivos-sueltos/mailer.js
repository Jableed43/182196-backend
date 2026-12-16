// =====================================================================
//  src/utils/mailer.js — mandar mails con Nodemailer
//
//  Nodemailer no manda mails: **habla con un servidor que los manda**.
//  Esa distinción es la que evita media clase de confusión.
//
//      tu API  ──SMTP──►  servidor de correo  ──►  la casilla
//
//  Por eso hace falta un host, un puerto y unas credenciales: son las
//  del servidor que va a mandar por vos.
// =====================================================================

import nodemailer from "nodemailer";

const URL_FRONT = process.env.FRONTEND_URL || "http://localhost:5173";

// ---------------------------------------------------------------------
//  El transporte
// ---------------------------------------------------------------------
//
// ⭐ Dos modos, y el de desarrollo es el que vas a usar en clase:
//
//    · sin SMTP_HOST  →  no manda nada: imprime el mail en la consola
//    · con SMTP_HOST  →  manda de verdad
//
// Es el mismo patrón del `STORAGE=local | supabase` de la clase 13:
// la misma interfaz por fuera, distinto quién hace el trabajo.

const hayServidor = Boolean(process.env.SMTP_HOST);

const transporte = hayServidor
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465, // 465 = TLS directo
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  : null;

// ---------------------------------------------------------------------
//  La única función que usa el resto de la app
// ---------------------------------------------------------------------

export const enviarMail = async ({ para, asunto, html, texto }) => {
  // 🖨️ Modo desarrollo: el "mail" sale por la consola del servidor.
  if (!transporte) {
    console.log("\n──────────── MAIL (modo desarrollo) ────────────");
    console.log("Para:   ", para);
    console.log("Asunto: ", asunto);
    console.log(texto);
    console.log("────────────────────────────────────────────────\n");
    return { modo: "consola" };
  }

  const info = await transporte.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: para,
    subject: asunto,
    text: texto,
    html,
  });

  return { modo: "smtp", id: info.messageId };
};

// ---------------------------------------------------------------------
//  El mail concreto de esta clase
// ---------------------------------------------------------------------

export const enviarMailDeReset = async (email, token) => {
  // ⭐ El link apunta al FRONT, no a la API. El que atiende ese click es
  //    React, que después le pasa el token al backend.
  const link = `${URL_FRONT}/reset-password?token=${token}`;

  return await enviarMail({
    para: email,
    asunto: "Restablecer tu contraseña",
    texto: `Para cambiar tu contraseña entrá acá (vence en 15 minutos):\n\n${link}\n\nSi no lo pediste, ignorá este mail.`,
    html: `<p>Para cambiar tu contraseña entrá acá (vence en 15 minutos):</p>
           <p><a href="${link}">${link}</a></p>
           <p>Si no lo pediste, ignorá este mail.</p>`,
  });
};

// =====================================================================
//  ⭐ EL LINK VA AL FRONT, NO A LA API
//
//  Es el error de diseño más común de este flujo:
//
//      ❌ http://localhost:3098/api/reset-password?token=...
//      ✅ http://localhost:5173/reset-password?token=...
//
//  Si apunta a la API, el usuario hace click y recibe un JSON en la
//  cara. El link tiene que abrir una PANTALLA donde escribir la
//  contraseña nueva; recién esa pantalla llama a la API.
//
//  🗣️ El mail no sabe nada de tu API. Sabe de tu sitio.
//
//  ---------------------------------------------------------------------
//  ⚠️ GMAIL NO ACEPTA TU CONTRASEÑA DE GMAIL
//
//  Si alguien quiere mandar de verdad con Gmail, necesita una
//  "contraseña de aplicación" (y 2FA activado). La contraseña normal
//  devuelve un error de autenticación y parece un bug del código.
//
//  Para la clase no hace falta: sin `SMTP_HOST` el mail sale por la
//  consola, que para mostrar el flujo es incluso mejor — se ve el link.
//
//  ---------------------------------------------------------------------
//  ⚠️ MANDAR EL MAIL NO PUEDE ROMPER EL ENDPOINT
//
//  Si el servidor de correo está caído, `sendMail` lanza. Y si eso
//  explota adentro del endpoint, el usuario recibe un 500 cuando el
//  token YA quedó guardado en la base.
//
//  Por eso el service lo envuelve en un try/catch propio: el mail es un
//  efecto, no el resultado.
// =====================================================================
