// © 2026 Martín Viera. Todos los derechos reservados.
//
// A qué página puede navegar la ventana. El preload (window.mvmd) se carga en
// CUALQUIER documento que abra la ventana: si se deja pasar todo "file://", un
// HTML ajeno soltado sobre la app (o en una carpeta de red) hereda el puente y
// puede leer el estado guardado y gastar la clave de IA. Solo pasa la app.

const path = require("node:path");
const { fileURLToPath } = require("node:url");

const comparable = (ruta) => (process.platform === "win32" ? path.resolve(ruta).toLowerCase() : path.resolve(ruta));

/** true solo si `url` es el index.html de la app (`indice`, ruta en disco). */
function esPaginaDeLaApp(url, indice) {
  try {
    const u = new URL(url);
    return u.protocol === "file:" && comparable(fileURLToPath(u)) === comparable(indice);
  } catch {
    return false; // URL inválida o file:// con otro equipo como host
  }
}

module.exports = { esPaginaDeLaApp };
