import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import { logosDir } from '../config/rutas.js';
import type { FotografoFila } from '../db/catalogo.repository.js';

// Los logos nunca los aporta el usuario: los genera la aplicación la primera vez que se
// piden y quedan guardados en datos/logos (no se anotan en la base de datos).
//
// Genera el logo "tipo firma" de un fotógrafo: su nombreInformal en letra manuscrita
// con un subrayado de trazo de plumilla. El texto se convierte a
// trazos vectoriales para que el SVG no dependa de fuentes externas (un <img> no puede
// cargarlas). Las fuentes viven en backend/assets/fonts y se incluyen en la imagen Docker.

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fontsDir = path.resolve(__dirname, '../../assets/fonts');

const script = opentype.loadSync(path.join(fontsDir, 'MrsSaintDelafield-Regular.ttf'));

// clipper-lib es CommonJS (module.exports = ClipperLib): se carga con require.
const ClipperLib = createRequire(import.meta.url)('clipper-lib') as typeof import('clipper-lib');

// Color de tinta pensado para el fondo oscuro del frontend (--color-text).
const TINTA = '#f2f1ed';

const NOMBRE_SIZE = 150;
const NOMBRE_BASELINE = 150;
// Cuánto se adelgaza cada borde de las letras (en unidades del dibujo, con la letra a 150) para
// que el trazo sea más fino que el de la fuente. Se calcula sobre los vectores (afinarTrazo()):
// antes se hacía con un filtro SVG de erosión (feMorphology), que el navegador aplica a píxeles,
// y al tamaño del logo borraba los perfiles finos (líneas cortadas) y dejaba los bordes dentados.
const EROSION_TRAZO = 0.6;

// Versión del dibujo. Se sube al cambiar cómo se dibuja el logo: los guardados sin su marca se
// regeneran al pedirlos (asegurarLogo()) y su dirección cambia (urlLogo()), para que los navegadores
// no sigan mostrando el anterior, que guardan en caché una hora.
const VERSION_DIBUJO = 2;
const VERSION_LOGO = `logo-v${VERSION_DIBUJO}`;

// Precisión de los cálculos: clipper trabaja con enteros, así que las coordenadas se multiplican
// por ESCALA (milésimas de unidad). TOLERANCIA: error máximo al convertir las curvas en segmentos.
const ESCALA = 1000;
const TOLERANCIA = 0.08;

type Punto = { X: number; Y: number };

// Convierte el contorno de la firma (rectas y curvas de Bézier de la fuente) en polígonos, con
// segmentos lo bastante cortos para que no se noten a ningún tamaño.
function poligonos(trazado: opentype.Path): Punto[][] {
  const resultado: Punto[][] = [];
  let actual: Punto[] = [];
  let x = 0;
  let y = 0;
  const anyadir = (px: number, py: number) => actual.push({ X: Math.round(px * ESCALA), Y: Math.round(py * ESCALA) });
  const curva = (puntos: number[][]) => {
    let largo = 0;
    for (let i = 1; i < puntos.length; i++) largo += Math.hypot(puntos[i][0] - puntos[i - 1][0], puntos[i][1] - puntos[i - 1][1]);
    const pasos = Math.max(4, Math.ceil(Math.sqrt(largo / TOLERANCIA)));
    for (let k = 1; k <= pasos; k++) {
      const t = k / pasos;
      if (puntos.length === 3) {
        const [p0, p1, p2] = puntos;
        anyadir((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t ** 2 * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t ** 2 * p2[1]);
      } else {
        const [p0, p1, p2, p3] = puntos;
        const c = (i: number) => (1 - t) ** 3 * p0[i] + 3 * (1 - t) ** 2 * t * p1[i] + 3 * (1 - t) * t ** 2 * p2[i] + t ** 3 * p3[i];
        anyadir(c(0), c(1));
      }
    }
  };
  for (const c of trazado.commands) {
    if (c.type === 'M') {
      if (actual.length > 2) resultado.push(actual);
      actual = [];
      anyadir(c.x, c.y);
      [x, y] = [c.x, c.y];
    } else if (c.type === 'L') {
      anyadir(c.x, c.y);
      [x, y] = [c.x, c.y];
    } else if (c.type === 'Q') {
      curva([[x, y], [c.x1, c.y1], [c.x, c.y]]);
      [x, y] = [c.x, c.y];
    } else if (c.type === 'C') {
      curva([[x, y], [c.x1, c.y1], [c.x2, c.y2], [c.x, c.y]]);
      [x, y] = [c.x, c.y];
    } else if (c.type === 'Z') {
      if (actual.length > 2) resultado.push(actual);
      actual = [];
    }
  }
  if (actual.length > 2) resultado.push(actual);
  return resultado;
}

// Adelgaza la firma: une primero todas las letras en una sola forma (los glifos manuscritos se
// solapan, y recortar el contorno de cada uno dejaría marcas en las uniones) y después la encoge
// EROSION_TRAZO hacia dentro, con esquinas redondeadas. Devuelve los datos de un <path> (evenodd).
function afinarTrazo(trazado: opentype.Path): string {
  const unida: Punto[][] = [];
  const union = new ClipperLib.Clipper();
  union.AddPaths(poligonos(trazado), ClipperLib.PolyType.ptSubject, true);
  union.Execute(ClipperLib.ClipType.ctUnion, unida, ClipperLib.PolyFillType.pftNonZero, ClipperLib.PolyFillType.pftNonZero);

  const afinada: Punto[][] = [];
  const desplazamiento = new ClipperLib.ClipperOffset(2, TOLERANCIA * ESCALA);
  desplazamiento.AddPaths(unida, ClipperLib.JoinType.jtRound, ClipperLib.EndType.etClosedPolygon);
  desplazamiento.Execute(afinada, -EROSION_TRAZO * ESCALA);

  const numero = (v: number) => (v / ESCALA).toFixed(2).replace(/\.?0+$/, '');
  return ClipperLib.Clipper.CleanPolygons(afinada, 0.02 * ESCALA)
    .filter((p) => p.length > 2)
    .map((p) => 'M' + p.map((q) => `${numero(q.X)} ${numero(q.Y)}`).join('L') + 'Z')
    .join('');
}

// Subrayado como trazo de plumilla: línea central cúbica y grosor variable que entra
// rápido, se ensancha y se afina hasta un hilo al final.
function subrayado(x0: number, x1: number, yIzq: number, yDer: number): string {
  const p = [
    [x0, yIzq],
    [x0 + (x1 - x0) * 0.3, yIzq - 6],
    [x0 + (x1 - x0) * 0.7, yDer + 14],
    [x1, yDer],
  ];
  const bez = (t: number, i: number) =>
    (1 - t) ** 3 * p[0][i] + 3 * (1 - t) ** 2 * t * p[1][i] + 3 * (1 - t) * t ** 2 * p[2][i] + t ** 3 * p[3][i];

  const pasos = 120;
  const arriba: string[] = [];
  const abajo: string[] = [];
  for (let k = 0; k <= pasos; k++) {
    const t = k / pasos;
    const dx = bez(Math.min(t + 1e-3, 1), 0) - bez(Math.max(t - 1e-3, 0), 0);
    const dy = bez(Math.min(t + 1e-3, 1), 1) - bez(Math.max(t - 1e-3, 0), 1);
    const len = Math.hypot(dx, dy);
    const nx = -dy / len;
    const ny = dx / len;
    const mitad = 0.25 + 2.4 * Math.sin((Math.PI * Math.min(t / 0.25, 1)) / 2) * (1 - t) ** 1.3;
    const x = bez(t, 0);
    const y = bez(t, 1);
    arriba.push(`${(x + nx * mitad).toFixed(2)},${(y + ny * mitad).toFixed(2)}`);
    abajo.push(`${(x - nx * mitad).toFixed(2)},${(y - ny * mitad).toFixed(2)}`);
  }
  return `M${arriba.join('L')}L${abajo.reverse().join('L')}Z`;
}

function escaparXml(texto: string): string {
  return texto.replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]!);
}

export function generarLogo(firma: string): string {
  const nombrePath = script.getPath(firma, 20, NOMBRE_BASELINE, NOMBRE_SIZE);
  const bb = nombrePath.getBoundingBox();

  const x0 = bb.x1 + 20;
  const x1 = bb.x2 + 30;
  const minX = Math.floor(Math.min(bb.x1, x0)) - 6;
  const minY = Math.floor(bb.y1) - 6;
  const ancho = Math.ceil(Math.max(bb.x2, x1) + 6 - minX);
  // El subrayado llega hasta y≈197; los rasgos descendentes pueden bajar más.
  const alto = Math.max(200, Math.ceil(bb.y2) + 6) - minY;
  const titulo = escaparXml(firma);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${ancho} ${alto}" role="img" aria-label="${titulo}">
  <!-- ${VERSION_LOGO} -->
  <title>${titulo}</title>
  <g fill="${TINTA}">
    <path d="${afinarTrazo(nombrePath)}" fill-rule="evenodd"/>
    <path d="${subrayado(x0, x1, 192, 156)}"/>
  </g>
</svg>
`;
}

// Dirección del logo en la API, con la versión del dibujo (?v=…) para que cambie con él.
export function urlLogo(nombreInformalNormalizado: string): string {
  return `/api/fotografos/${nombreInformalNormalizado}/logo?v=${VERSION_DIBUJO}`;
}

export function rutaLogo(nombreInformalNormalizado: string): string {
  return path.join(logosDir, `${nombreInformalNormalizado}.svg`);
}

// Devuelve la ruta en disco del logo del fotógrafo: datos/logos/<nombreInformalNormalizado>.svg
// ("Santi Estévez" -> santi-estevez.svg). Si no existe, se genera con el nombreInformal como
// firma. Al cambiar el nombreInformal, cambiarNombreInformal() borra el logo anterior. Un logo de
// una versión anterior del dibujo (sin VERSION_LOGO) se vuelve a generar.
export function asegurarLogo(fotografo: Pick<FotografoFila, 'nombreInformal' | 'nombreInformalNormalizado'>): string {
  const ruta = rutaLogo(fotografo.nombreInformalNormalizado);
  if (!existsSync(ruta) || !readFileSync(ruta, 'utf-8').includes(VERSION_LOGO)) {
    mkdirSync(logosDir, { recursive: true });
    writeFileSync(ruta, generarLogo(fotografo.nombreInformal), 'utf-8');
  }
  return ruta;
}
