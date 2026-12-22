// Seguridad de la app de escritorio: qué puede abrir la ventana que tiene el
// puente (window.mvmd) y con qué permisos corre el workflow que publica.
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const { esPaginaDeLaApp } = require("../desktop/navegacion.cjs");
const leer = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url), "utf8");

test("la ventana solo navega al index de la app, no a cualquier file://", () => {
  const indice = fileURLToPath(new URL("../desktop/renderer/app/index.html", import.meta.url));
  const propia = pathToFileURL(indice).href;
  assert.equal(esPaginaDeLaApp(propia, indice), true);
  assert.equal(esPaginaDeLaApp(`${propia}?lang=pt#x`, indice), true);
  for (const ajena of [
    "file:///home/ana/Descargas/informe.html",
    "file://servidor/compartida/informe.html",
    `${propia}/../otra.html`,
    propia.replace("index.html", "../../../informe.html"),
    "https://ejemplo.com/index.html",
    "javascript:alert(1)",
    "no es una url",
  ]) assert.equal(esPaginaDeLaApp(ajena, indice), false, ajena);
});

test("main.cjs usa esa regla y todo lo que requiere viaja en el instalador", () => {
  const main = leer("desktop/main.cjs");
  const manejador = main.slice(main.indexOf('"will-navigate"')).split("});")[0];
  assert.match(manejador, /!esPaginaDeLaApp\(url, INDICE\)\) e\.preventDefault\(\)/);
  const { files } = JSON.parse(leer("desktop/package.json")).build;
  for (const [, modulo] of main.matchAll(/require\("\.\/([\w-]+\.cjs)"\)/g)) assert.ok(files.includes(modulo), `falta ${modulo} en build.files`);
});

test("ningún workflow da escritura a todos sus jobs", () => {
  const carpeta = new URL("../.github/workflows/", import.meta.url);
  for (const nombre of readdirSync(carpeta)) {
    const general = leer(`.github/workflows/${nombre}`).split(/^jobs:/m)[0];
    assert.match(general, /^permissions:\n {2}contents: read$/m, nombre);
    assert.doesNotMatch(general, /: write/, nombre);
  }
});
