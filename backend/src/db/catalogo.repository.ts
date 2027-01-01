import { existsSync } from 'node:fs';
import path from 'node:path';
import { fotosDir } from '../config/rutas.js';
import { validadorCatalogo } from '../reglas/index.js';
import type { Visibilidad } from '../types/catalogo.js';
import { abrirBaseDatos } from './conexion.js';

const db = abrirBaseDatos();

// Validador de reglas de negocio sobre esta conexión (ver reglas/validaciones.ts).
export const validar = validadorCatalogo(db);

// Datos del fotógrafo. Su cuenta (usuario, email, passwordHash) está en usuarios y las consultas
// públicas no la leen.
export interface FotografoFila {
  idFotografo: number;
  idUsuario: number;
  nombreInformal: string;
  nombreInformalNormalizado: string;
  nombre: string;
  primerApellido: string;
  segundoApellido: string | null;
  descripcion: string;
}

export interface FotografoConTotales extends FotografoFila {
  portfolioCount: number;
  collectionCount: number;
}

export interface PortfolioFila {
  idPortfolio: number;
  nombreNormalizado: string;
  nombre: string;
  descripcion: string | null;
  idColeccionPortada: number | null;
  visibilidad: Visibilidad;
  // nombreNormalizado de la colección de portada (idColeccionPortada), o null si no hay.
  coleccionPortada: string | null;
}

export interface PortfolioConPortada extends PortfolioFila {
  collectionCount: number;
  // Fotos de las colecciones que cuentan en collectionCount (las que existen para quien mira).
  photoCount: number;
  // Portada de la colección de portada del portfolio o, si no hay, de la primera (nombreNormalizado
  // de la colección, que es su carpeta, + archivo).
  coverCarpetaColeccion: string | null;
  coverFilename: string | null;
}

// carpetaFotografo, carpetaPortfolio y nombreNormalizado (las carpetas) sirven para construir la
// ruta de las fotos.
export interface ColeccionResumenFila {
  idColeccion: number;
  carpetaFotografo: string;
  nombreInformal: string;
  nombrePortfolio: string;
  carpetaPortfolio: string;
  nombreNormalizado: string;
  nombre: string;
  descripcion: string | null;
  tags: string[];
  coverFilename: string | null;
  photoCount: number;
  visibilidad: Visibilidad;
}

export interface ColeccionFila {
  idColeccion: number;
  carpetaFotografo: string;
  nombreInformal: string;
  idPortfolio: number;
  nombrePortfolio: string;
  carpetaPortfolio: string;
  nombreNormalizado: string;
  nombre: string;
  descripcion: string | null;
  idFotoPortada: number | null;
  // La de la colección y la de su portfolio (la que manda es la más restrictiva de las dos).
  visibilidad: Visibilidad;
  portfolioVisibilidad: Visibilidad;
  tags: string[];
}

export interface FotoFila {
  idFoto: number;
  nombreFichero: string;
  titulo: string | null;
  orden: number;
  ancho: number | null;
  alto: number | null;
  // EXIF completo en JSON (con la ubicación GPS), o null (utils/metadatos-foto.ts).
  metadatos: string | null;
}

// Nombre de archivo de la portada de una colección: la foto idFotoPortada o, si no hay, la
// primera por orden. "a" es el alias de la tabla colecciones en la consulta que lo usa.
const PORTADA_COLECCION = `COALESCE(
  (SELECT nombreFichero FROM fotos WHERE idFoto = a.idFotoPortada),
  (SELECT nombreFichero FROM fotos WHERE idColeccion = a.idColeccion ORDER BY orden LIMIT 1)
)`;

// nombreNormalizado de la colección de portada de un portfolio ("p"), si la tiene elegida.
const COLECCION_PORTADA = `(SELECT nombreNormalizado FROM colecciones WHERE idColeccion = p.idColeccionPortada)`;

const TAGS_COLECCION = `(SELECT json_group_array(tag) FROM (SELECT tag FROM coleccionTags WHERE idColeccion = a.idColeccion ORDER BY orden))`;

const FOTOGRAFO_COLUMNAS = `f.idFotografo, f.idUsuario, f.nombreInformal, f.nombreInformalNormalizado, f.nombre,
  f.primerApellido, f.segundoApellido, f.descripcion`;

// En las URL, fotógrafos, portfolios y colecciones se identifican por su nombre normalizado
// ("Proyectos personales" -> "proyectos-personales"). El segmento que llega se normaliza con la
// función SQL normalizarNombre registrada en la conexión antes de compararlo con la columna, así
// que también se aceptan el nombre con espacios, tildes o mayúsculas.
const COMO_SEGMENTO = (expr: string) => `normalizarNombre(${expr})`;

// Colección con su portfolio y fotógrafo (para construir rutas de fotos y filtrar).
const COLECCION_FROM = `
  FROM colecciones a
  JOIN portfolios p ON p.idPortfolio = a.idPortfolio
  JOIN fotografos f ON f.idFotografo = p.idFotografo`;

// Visibilidad (Visibilidad en types/catalogo.ts) de un portfolio o una colección para los demás
// usuarios (su fotógrafo y el administrador lo ven y entran siempre):
// - 'oculto': como si no existiera (ni en los listados, ni en los totales, ni como portada).
// - 'bloqueado': existe (sale en los listados y en los totales, con su nombre), pero no se puede
//   entrar: no da portada, su página responde "acceso restringido" (403) y sus fotos no se sirven.
// - 'visible': cualquiera lo ve y entra.
// Lo de un portfolio vale para todas sus colecciones. Las consultas de lectura reciben en @ve quién
// mira: VER_TODO (el administrador, y los servicios, que ya han comprobado el permiso), el
// nombreInformalNormalizado de un fotógrafo (ve y entra también en todo lo suyo) o null (lo de los
// demás). "f", "p" y "a" son los alias de fotografos, portfolios y colecciones. _VISIBLE: existe para
// quien mira; _ACCESIBLE: además puede entrar (ver su contenido y sus fotos).
export type Vista = string | null;
export const VER_TODO = '';
const VE_LO_OCULTO = `(@ve = '' OR f.nombreInformalNormalizado = @ve)`;
const PORTFOLIO_VISIBLE = `(p.visibilidad <> 'oculto' OR ${VE_LO_OCULTO})`;
const COLECCION_VISIBLE = `(a.visibilidad <> 'oculto' OR ${VE_LO_OCULTO})`;
const PORTFOLIO_ACCESIBLE = `(p.visibilidad = 'visible' OR ${VE_LO_OCULTO})`;
const COLECCION_ACCESIBLE = `(a.visibilidad = 'visible' OR ${VE_LO_OCULTO})`;

const consultas = {
  fotografos: db.prepare(`
    SELECT ${FOTOGRAFO_COLUMNAS},
      (SELECT count(*) FROM portfolios p WHERE p.idFotografo = f.idFotografo AND ${PORTFOLIO_VISIBLE}) AS portfolioCount,
      (SELECT count(*) FROM colecciones a JOIN portfolios p ON p.idPortfolio = a.idPortfolio
        WHERE p.idFotografo = f.idFotografo AND ${PORTFOLIO_VISIBLE} AND ${COLECCION_VISIBLE}) AS collectionCount
    FROM fotografos f
    ORDER BY f.idFotografo`),

  fotografo: db.prepare(
    `SELECT ${FOTOGRAFO_COLUMNAS} FROM fotografos f WHERE f.nombreInformalNormalizado = ${COMO_SEGMENTO('?')}`,
  ),

  // La portada es la de la colección de portada o, si no hay (o quien mira no puede entrar en ella),
  // la de la primera colección en la que puede entrar; un portfolio bloqueado para quien mira, sin
  // portada.
  portfoliosDeFotografo: db.prepare(`
    SELECT p.idPortfolio, p.nombreNormalizado, p.nombre, p.descripcion, p.idColeccionPortada, p.visibilidad, ${COLECCION_PORTADA} AS coleccionPortada,
      (SELECT count(*) FROM colecciones a WHERE a.idPortfolio = p.idPortfolio AND ${COLECCION_VISIBLE}) AS collectionCount,
      (SELECT count(*) FROM fotos o JOIN colecciones a ON a.idColeccion = o.idColeccion
        WHERE a.idPortfolio = p.idPortfolio AND ${COLECCION_VISIBLE}) AS photoCount,
      primero.nombreNormalizado AS coverCarpetaColeccion,
      (SELECT ${PORTADA_COLECCION} FROM colecciones a WHERE a.idColeccion = primero.idColeccion) AS coverFilename
    FROM portfolios p
    JOIN fotografos f ON f.idFotografo = p.idFotografo
    LEFT JOIN colecciones primero ON ${PORTFOLIO_ACCESIBLE} AND primero.idColeccion = COALESCE(
      (SELECT a.idColeccion FROM colecciones a WHERE a.idColeccion = p.idColeccionPortada AND ${COLECCION_ACCESIBLE}),
      (SELECT a.idColeccion FROM colecciones a WHERE a.idPortfolio = p.idPortfolio AND ${COLECCION_ACCESIBLE} ORDER BY a.orden LIMIT 1)
    )
    WHERE p.idFotografo = @idFotografo AND ${PORTFOLIO_VISIBLE}
    ORDER BY p.orden`),

  portfolio: db.prepare(`
    SELECT p.idPortfolio, p.nombreNormalizado, p.nombre, p.descripcion, p.idColeccionPortada, p.visibilidad, ${COLECCION_PORTADA} AS coleccionPortada
    FROM portfolios p
    JOIN fotografos f ON f.idFotografo = p.idFotografo
    WHERE p.idFotografo = @idFotografo AND p.nombreNormalizado = ${COMO_SEGMENTO('@portfolio')} AND ${PORTFOLIO_VISIBLE}`),

  // Filtros opcionales: NULL en un parámetro desactiva ese filtro. Las de un portfolio
  // (@idPortfolio) incluyen las bloqueadas para quien mira, sin portada; las de todo el catálogo
  // (/api/colecciones), solo aquellas en las que puede entrar.
  colecciones: db.prepare(`
    SELECT a.idColeccion, f.nombreInformalNormalizado AS carpetaFotografo, f.nombreInformal, p.nombre AS nombrePortfolio, p.nombreNormalizado AS carpetaPortfolio,
      a.nombreNormalizado, a.nombre, a.descripcion, a.visibilidad,
      ${TAGS_COLECCION} AS tags,
      CASE WHEN ${PORTFOLIO_ACCESIBLE} AND ${COLECCION_ACCESIBLE} THEN ${PORTADA_COLECCION} END AS coverFilename,
      (SELECT count(*) FROM fotos WHERE idColeccion = a.idColeccion) AS photoCount
    ${COLECCION_FROM}
    WHERE (@idPortfolio IS NULL OR a.idPortfolio = @idPortfolio)
      AND (@tag IS NULL OR EXISTS (SELECT 1 FROM coleccionTags t WHERE t.idColeccion = a.idColeccion AND t.tag = @tag))
      AND ${PORTFOLIO_VISIBLE} AND ${COLECCION_VISIBLE}
      AND (@idPortfolio IS NOT NULL OR (${PORTFOLIO_ACCESIBLE} AND ${COLECCION_ACCESIBLE}))
    ORDER BY f.idFotografo, p.orden, a.orden`),

  coleccion: db.prepare(`
    SELECT a.idColeccion, f.nombreInformalNormalizado AS carpetaFotografo, f.nombreInformal, p.idPortfolio, p.nombre AS nombrePortfolio,
      p.nombreNormalizado AS carpetaPortfolio, a.nombreNormalizado, a.nombre, a.descripcion, a.idFotoPortada,
      a.visibilidad, p.visibilidad AS portfolioVisibilidad,
      ${TAGS_COLECCION} AS tags
    ${COLECCION_FROM}
    WHERE f.idFotografo = @idFotografo
      AND p.nombreNormalizado = ${COMO_SEGMENTO('@portfolio')}
      AND a.nombreNormalizado = ${COMO_SEGMENTO('@coleccion')}
      AND ${PORTFOLIO_VISIBLE} AND ${COLECCION_VISIBLE}`),

  fotosDeColeccion: db.prepare(`
    SELECT idFoto, nombreFichero, titulo, orden, ancho, alto, metadatos
    FROM fotos WHERE idColeccion = ? ORDER BY orden`),

  // Para el sitemap (services/seo.service.ts): lo que cualquiera puede ver y en lo que puede entrar
  // (nada oculto ni bloqueado), con la fecha de su última modificación. Un fotógrafo sin portfolios
  // (o sin ninguno visible) sale con portfolio NULL, y un portfolio sin colecciones, con coleccion NULL.
  paginasPublicas: db.prepare(`
    SELECT f.nombreInformalNormalizado AS fotografo, f.fechaModificacion AS fechaFotografo,
      p.nombreNormalizado AS portfolio, p.fechaModificacion AS fechaPortfolio,
      a.idColeccion, a.nombreNormalizado AS coleccion,
      max(a.fechaModificacion, COALESCE((SELECT max(fechaModificacion) FROM fotos WHERE idColeccion = a.idColeccion), '')) AS fechaColeccion
    FROM fotografos f
    LEFT JOIN portfolios p ON p.idFotografo = f.idFotografo AND p.visibilidad = 'visible'
    LEFT JOIN colecciones a ON a.idPortfolio = p.idPortfolio AND a.visibilidad = 'visible'
    ORDER BY f.idFotografo, p.orden, a.orden`),

  tags: db.prepare(`
    SELECT DISTINCT t.tag FROM coleccionTags t JOIN colecciones a ON a.idColeccion = t.idColeccion
      JOIN portfolios p ON p.idPortfolio = a.idPortfolio
      JOIN fotografos f ON f.idFotografo = p.idFotografo
    WHERE ${PORTFOLIO_ACCESIBLE} AND ${COLECCION_ACCESIBLE}`),

  cambiarVisibilidadPortfolio: db.prepare('UPDATE portfolios SET visibilidad = @visibilidad WHERE idPortfolio = @idPortfolio'),

  cambiarVisibilidadColeccion: db.prepare('UPDATE colecciones SET visibilidad = @visibilidad WHERE idColeccion = @idColeccion'),

  insertarUsuario: db.prepare(
    'INSERT INTO usuarios (usuario, email, passwordHash) VALUES (@usuario, @email, @passwordHash)',
  ),

  // passwordHash NULL = conservar la contraseña actual.
  actualizarUsuario: db.prepare(
    `UPDATE usuarios SET email = @email, passwordHash = COALESCE(@passwordHash, passwordHash)
     WHERE idUsuario = @idUsuario`,
  ),

  // Borra también su fotógrafo (y con él sus portfolios, colecciones y fotos) en cascada.
  eliminarUsuario: db.prepare('DELETE FROM usuarios WHERE idUsuario = ?'),

  usuarioExiste: db.prepare('SELECT 1 FROM usuarios WHERE usuario = ?'),

  administrador: db.prepare(
    "SELECT idUsuario, usuario, passwordHash, fechaUltimoAcceso FROM usuarios WHERE rol = 'administrador'",
  ),

  cambiarContrasenya: db.prepare('UPDATE usuarios SET passwordHash = @passwordHash WHERE idUsuario = @idUsuario'),

  // Para iniciar sesión con el nombre de usuario o con el correo (sin distinguir mayúsculas).
  usuarioPorUsuario: db.prepare('SELECT idUsuario, passwordHash FROM usuarios WHERE usuario = ?'),
  usuarioPorEmail: db.prepare('SELECT idUsuario, passwordHash FROM usuarios WHERE email = ?'),

  // Lo que se muestra del usuario con la sesión iniciada (con su fotógrafo, si lo tiene).
  usuarioSesion: db.prepare(
    `SELECT u.idUsuario, u.usuario, u.email, u.rol, u.temaPreferido, u.fotoActualizada, f.nombreInformal, f.nombreInformalNormalizado
     FROM usuarios u LEFT JOIN fotografos f ON f.idUsuario = u.idUsuario
     WHERE u.idUsuario = ?`,
  ),

  // "Mi perfil": todo lo del usuario y, si lo es, de su fotógrafo (con sus totales). Nunca el hash.
  perfil: db.prepare(
    `SELECT u.idUsuario, u.usuario, u.email, u.rol, u.temaPreferido, u.fotoActualizada, u.fechaCreacion, u.fechaUltimoAcceso,
       u.passwordHash IS NOT NULL AS tieneContrasenya,
       f.idFotografo, f.nombreInformal, f.nombreInformalNormalizado, f.nombre, f.primerApellido,
       f.segundoApellido, f.descripcion,
       (SELECT count(*) FROM portfolios p WHERE p.idFotografo = f.idFotografo) AS portfolioCount,
       (SELECT count(*) FROM colecciones c JOIN portfolios p ON p.idPortfolio = c.idPortfolio
         WHERE p.idFotografo = f.idFotografo) AS collectionCount
     FROM usuarios u LEFT JOIN fotografos f ON f.idUsuario = u.idUsuario
     WHERE u.idUsuario = ?`,
  ),

  guardarTemaPreferido: db.prepare('UPDATE usuarios SET temaPreferido = @tema WHERE idUsuario = @idUsuario'),
  cambiarNombreUsuario: db.prepare('UPDATE usuarios SET usuario = @usuario WHERE idUsuario = @idUsuario'),
  passwordHashDe: db.prepare('SELECT passwordHash FROM usuarios WHERE idUsuario = ?'),

  // fecha null = sin foto de perfil.
  guardarFotoActualizada: db.prepare('UPDATE usuarios SET fotoActualizada = @fecha WHERE idUsuario = @idUsuario'),

  insertarSesion: db.prepare(
    'INSERT INTO sesiones (idUsuario, tokenHash, fechaExpiracion) VALUES (@idUsuario, @tokenHash, @fechaExpiracion)',
  ),
  sesionVigente: db.prepare(
    "SELECT idUsuario FROM sesiones WHERE tokenHash = ? AND fechaExpiracion > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')",
  ),
  eliminarSesion: db.prepare('DELETE FROM sesiones WHERE tokenHash = ?'),
  eliminarOtrasSesiones: db.prepare('DELETE FROM sesiones WHERE idUsuario = ? AND tokenHash <> ?'),
  eliminarSesionesCaducadas: db.prepare(
    "DELETE FROM sesiones WHERE fechaExpiracion <= strftime('%Y-%m-%dT%H:%M:%fZ', 'now')",
  ),

  eliminarSesionesDe: db.prepare('DELETE FROM sesiones WHERE idUsuario = ?'),

  // Recuperación de la contraseña (services/recuperacion.service.ts).
  usuarioParaRecuperar: db.prepare(
    `SELECT u.idUsuario, u.email, f.nombre
     FROM usuarios u LEFT JOIN fotografos f ON f.idUsuario = u.idUsuario
     WHERE u.email = ?`,
  ),
  // Un enlace por usuario (idUsuario es UNIQUE): pedir otro sustituye al anterior.
  guardarRecuperacion: db.prepare(
    `INSERT INTO recuperacionesContrasenya (idUsuario, tokenHash, fechaExpiracion) VALUES (@idUsuario, @tokenHash, @fechaExpiracion)
     ON CONFLICT (idUsuario) DO UPDATE SET tokenHash = excluded.tokenHash, fechaExpiracion = excluded.fechaExpiracion,
       fechaCreacion = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`,
  ),
  recuperacionVigente: db.prepare(
    "SELECT idUsuario FROM recuperacionesContrasenya WHERE tokenHash = ? AND fechaExpiracion > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')",
  ),
  // Si se pidió otro enlace hace menos de @segundos (para no enviar correos en ráfaga).
  recuperacionReciente: db.prepare(
    "SELECT 1 FROM recuperacionesContrasenya WHERE idUsuario = @idUsuario AND fechaCreacion > strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-' || @segundos || ' seconds')",
  ),
  eliminarRecuperacion: db.prepare('DELETE FROM recuperacionesContrasenya WHERE idUsuario = ?'),
  eliminarRecuperacionesCaducadas: db.prepare(
    "DELETE FROM recuperacionesContrasenya WHERE fechaExpiracion <= strftime('%Y-%m-%dT%H:%M:%fZ', 'now')",
  ),

  // Configuración de la aplicación («Administración»; ver services/configuracion.service.ts).
  modoMantenimiento: db.prepare('SELECT modoMantenimiento FROM configuracion WHERE idConfiguracion = 1'),
  cambiarModoMantenimiento: db.prepare(
    "UPDATE configuracion SET modoMantenimiento = ?, fechaModificacion = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE idConfiguracion = 1",
  ),
  visibilidadRecursos: db.prepare('SELECT recurso, visible FROM visibilidadRecursos ORDER BY recurso'),
  cambiarVisibilidadRecurso: db.prepare(`
    INSERT INTO visibilidadRecursos (recurso, visible) VALUES (@recurso, @visible)
    ON CONFLICT (recurso) DO UPDATE SET visible = excluded.visible, fechaModificacion = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  `),

  registrarAcceso: db.prepare(
    "UPDATE usuarios SET fechaUltimoAcceso = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE idUsuario = ?",
  ),

  insertarFotografo: db.prepare(
    `INSERT INTO fotografos (idUsuario, nombreInformal, nombreInformalNormalizado, nombre, primerApellido,
       segundoApellido, descripcion)
     VALUES (@idUsuario, @nombreInformal, @nombreInformalNormalizado, @nombre, @primerApellido,
       @segundoApellido, @descripcion)`,
  ),

  // Para el formulario de edición: datos del fotógrafo y, de su usuario, el email y si tiene
  // contraseña (nunca el hash).
  fotografoEdicion: db.prepare(
    `SELECT f.idFotografo, f.idUsuario, f.nombreInformal, f.nombreInformalNormalizado, f.nombre, f.primerApellido,
       f.segundoApellido, u.email, f.descripcion, u.passwordHash IS NOT NULL AS tieneContrasenya, u.fotoActualizada
     FROM fotografos f JOIN usuarios u ON u.idUsuario = f.idUsuario
     WHERE f.nombreInformalNormalizado = ${COMO_SEGMENTO('?')}`,
  ),

  actualizarFotografo: db.prepare(
    `UPDATE fotografos SET nombreInformal = @nombreInformal, nombreInformalNormalizado = @nombreInformalNormalizado,
       nombre = @nombre, primerApellido = @primerApellido, segundoApellido = @segundoApellido,
       descripcion = @descripcion
     WHERE idFotografo = @idFotografo`,
  ),

  // Los portfolios nuevos van al final de los del fotógrafo.
  insertarPortfolio: db.prepare(
    `INSERT INTO portfolios (idFotografo, nombreNormalizado, nombre, descripcion, orden)
     VALUES (@idFotografo, @nombreNormalizado, @nombre, @descripcion,
       (SELECT COALESCE(max(orden) + 1, 0) FROM portfolios WHERE idFotografo = @idFotografo))`,
  ),

  actualizarPortfolio: db.prepare(
    `UPDATE portfolios SET nombre = @nombre, nombreNormalizado = @nombreNormalizado, descripcion = @descripcion
     WHERE idPortfolio = @id`,
  ),

  eliminarPortfolio: db.prepare('DELETE FROM portfolios WHERE idPortfolio = ?'),

  cambiarOrdenPortfolio: db.prepare('UPDATE portfolios SET orden = @orden WHERE idPortfolio = @idPortfolio'),

  numeroColecciones: db.prepare('SELECT count(*) AS n FROM colecciones WHERE idPortfolio = ?'),

  // Las colecciones nuevas van al final de las del portfolio.
  insertarColeccion: db.prepare(
    `INSERT INTO colecciones (idPortfolio, nombreNormalizado, nombre, descripcion, orden)
     VALUES (@idPortfolio, @nombreNormalizado, @nombre, @descripcion,
       (SELECT COALESCE(max(orden) + 1, 0) FROM colecciones WHERE idPortfolio = @idPortfolio))`,
  ),

  actualizarColeccion: db.prepare(
    `UPDATE colecciones SET nombre = @nombre, nombreNormalizado = @nombreNormalizado, descripcion = @descripcion
     WHERE idColeccion = @id`,
  ),

  cambiarFotoPortada: db.prepare('UPDATE colecciones SET idFotoPortada = @idFoto WHERE idColeccion = @idColeccion'),

  cambiarColeccionPortada: db.prepare('UPDATE portfolios SET idColeccionPortada = @idColeccion WHERE idPortfolio = @idPortfolio'),

  cambiarOrdenColeccion: db.prepare('UPDATE colecciones SET orden = @orden WHERE idColeccion = @idColeccion'),

  borrarTagsColeccion: db.prepare('DELETE FROM coleccionTags WHERE idColeccion = ?'),

  insertarTagColeccion: db.prepare('INSERT INTO coleccionTags (idColeccion, tag, orden) VALUES (?, ?, ?)'),

  eliminarColeccion: db.prepare('DELETE FROM colecciones WHERE idColeccion = ?'),

  numeroFotos: db.prepare('SELECT count(*) AS n FROM fotos WHERE idColeccion = ?'),

  // Las fotos nuevas van al final de las dla colección.
  insertarFoto: db.prepare(
    `INSERT INTO fotos (idColeccion, nombreFichero, orden, ancho, alto, metadatos)
     VALUES (@idColeccion, @nombreFichero,
       (SELECT COALESCE(max(orden) + 1, 0) FROM fotos WHERE idColeccion = @idColeccion), @ancho, @alto, @metadatos)`,
  ),

  foto: db.prepare(
    'SELECT idFoto, nombreFichero, titulo, orden, ancho, alto, metadatos FROM fotos WHERE idColeccion = ? AND nombreFichero = ?',
  ),

  // Las fotos guardadas aún en su formato original (anteriores a la conversión a AVIF), con su carpeta.
  fotosSinConvertir: db.prepare(`
    SELECT f.idFoto, f.idColeccion, f.nombreFichero, a.nombre AS coleccion, p.nombre AS portfolio,
      ft.nombreInformalNormalizado AS carpetaFotografo, p.nombreNormalizado AS carpetaPortfolio,
      a.nombreNormalizado AS carpetaColeccion
    FROM fotos f JOIN colecciones a ON a.idColeccion = f.idColeccion
      JOIN portfolios p ON p.idPortfolio = a.idPortfolio JOIN fotografos ft ON ft.idFotografo = p.idFotografo
    WHERE lower(f.nombreFichero) NOT LIKE '%.avif'
    ORDER BY f.idFoto`),
  cambiarFicheroFoto: db.prepare(
    'UPDATE fotos SET nombreFichero = @nombreFichero, ancho = @ancho, alto = @alto, metadatos = @metadatos WHERE idFoto = @idFoto',
  ),
  cambiarOrdenFoto: db.prepare('UPDATE fotos SET orden = @orden WHERE idFoto = @idFoto'),

  cambiarTituloFoto: db.prepare('UPDATE fotos SET titulo = @titulo WHERE idFoto = @idFoto'),

  // Si era la portada dla colección, idFotoPortada queda a NULL (ON DELETE SET NULL).
  eliminarFoto: db.prepare('DELETE FROM fotos WHERE idFoto = ?'),

  numeroPortfolios: db.prepare('SELECT count(*) AS n FROM portfolios WHERE idFotografo = ?'),
};

function conTags<T extends { tags: string }>(fila: T): Omit<T, 'tags'> & { tags: string[] } {
  return { ...fila, tags: JSON.parse(fila.tags) as string[] };
}

// ve: quién mira (ver "Visibilidad"). Por defecto, todo: es lo que necesitan los servicios, que
// modifican el catálogo con el permiso ya comprobado. Las rutas de consulta pasan siempre la suya.
export function listarFotografos(ve: Vista = VER_TODO): FotografoConTotales[] {
  return consultas.fotografos.all({ ve }) as FotografoConTotales[];
}

// segmento: el fotógrafo tal como viene en la URL; se normaliza y se compara con
// nombreInformalNormalizado (así también se acepta "Santi Estévez").
export function obtenerFotografo(segmento: string): FotografoFila | undefined {
  return consultas.fotografo.get(segmento) as FotografoFila | undefined;
}

export function listarPortfolios(idFotografo: number, ve: Vista = VER_TODO): PortfolioConPortada[] {
  return consultas.portfoliosDeFotografo.all({ idFotografo, ve }) as PortfolioConPortada[];
}

// portfolio/coleccion: el segmento tal como viene en la URL; se compara con su nombreNormalizado.
export function obtenerPortfolio(idFotografo: number, portfolio: string, ve: Vista = VER_TODO): PortfolioFila | undefined {
  return consultas.portfolio.get({ idFotografo, portfolio, ve }) as PortfolioFila | undefined;
}

export function listarColecciones(filtro: { idPortfolio?: number; tag?: string } = {}, ve: Vista = VER_TODO): ColeccionResumenFila[] {
  const filas = consultas.colecciones.all({
    idPortfolio: filtro.idPortfolio ?? null,
    tag: filtro.tag ?? null,
    ve,
  }) as (Omit<ColeccionResumenFila, 'tags'> & { tags: string })[];
  return filas.map(conTags);
}

// Una colección se identifica por su nombreNormalizado dentro de su portfolio, y el portfolio por el
// suyo dentro del fotógrafo, ambos como vienen en la URL.
export function obtenerColeccion(idFotografo: number, portfolio: string, coleccion: string, ve: Vista = VER_TODO): ColeccionFila | undefined {
  const fila = consultas.coleccion.get({ idFotografo, portfolio, coleccion, ve }) as
    | (Omit<ColeccionFila, 'tags'> & { tags: string })
    | undefined;
  return fila && conTags(fila);
}

export function listarFotos(idColeccion: number): FotoFila[] {
  return consultas.fotosDeColeccion.all(idColeccion) as FotoFila[];
}

export function obtenerFoto(idColeccion: number, nombreFichero: string): FotoFila | undefined {
  return consultas.foto.get(idColeccion, nombreFichero) as FotoFila | undefined;
}

// Solo para services/foto.service.ts, que valida antes las reglas de negocio y guarda o borra el
// fichero en la misma transacción.
export function insertarFoto(
  idColeccion: number,
  foto: { nombreFichero: string; ancho: number | null; alto: number | null; metadatos: string | null },
): void {
  consultas.insertarFoto.run({ idColeccion, ...foto });
}

export interface FotoSinConvertir {
  idFoto: number;
  idColeccion: number;
  nombreFichero: string;
  coleccion: string;
  portfolio: string;
  carpetaFotografo: string;
  carpetaPortfolio: string;
  carpetaColeccion: string;
}

export function listarFotosSinConvertir(): FotoSinConvertir[] {
  return consultas.fotosSinConvertir.all() as FotoSinConvertir[];
}

// Solo para services/foto.service.ts (conversión a AVIF), con el fichero en la misma transacción.
export function cambiarFicheroFoto(
  idFoto: number,
  foto: { nombreFichero: string; ancho: number; alto: number; metadatos: string | null },
): void {
  consultas.cambiarFicheroFoto.run({ idFoto, ...foto });
}

export function cambiarOrdenFoto(idFoto: number, orden: number): void {
  consultas.cambiarOrdenFoto.run({ idFoto, orden });
}

export function cambiarTituloFoto(idFoto: number, titulo: string | null): void {
  consultas.cambiarTituloFoto.run({ idFoto, titulo });
}

export function eliminarFoto(idFoto: number): void {
  consultas.eliminarFoto.run(idFoto);
}

export interface PaginaPublicaFila {
  fotografo: string;
  fechaFotografo: string;
  portfolio: string | null;
  fechaPortfolio: string | null;
  idColeccion: number | null;
  coleccion: string | null;
  fechaColeccion: string | null;
}

// Fotógrafos, portfolios y colecciones que puede ver y en los que puede entrar cualquiera (sitemap).
export function listarPaginasPublicas(): PaginaPublicaFila[] {
  return consultas.paginasPublicas.all() as PaginaPublicaFila[];
}

export function listarTags(ve: Vista = VER_TODO): string[] {
  return (consultas.tags.all({ ve }) as { tag: string }[]).map((f) => f.tag);
}

// La carpeta de fotos de cada fotógrafo debe llamarse como su nombreInformalNormalizado. Al
// arrancar solo se avisa (no se corrige nada automáticamente).
for (const { nombreInformal, nombreInformalNormalizado } of listarFotografos()) {
  if (!existsSync(path.join(fotosDir, nombreInformalNormalizado))) {
    console.warn(`Aviso: falta la carpeta fotos/${nombreInformalNormalizado} de '${nombreInformal}'`);
  }
}

// Ejecuta fn en una transacción: si lanza una excepción, se deshacen sus cambios en la BD.
export function enTransaccion<T>(fn: () => T): T {
  return db.transaction(fn)();
}

// ---------------- Usuarios ----------------
// Solo para services/fotografo.service.ts, que valida antes las reglas de negocio y crea o elimina
// el usuario junto con su fotógrafo en la misma transacción.

export interface NuevoUsuario {
  usuario: string;
  email: string | null;
  passwordHash: string | null;
}

export function insertarUsuario(usuario: NuevoUsuario): number {
  return Number(consultas.insertarUsuario.run(usuario).lastInsertRowid);
}

// passwordHash null = conservar la contraseña actual.
export function actualizarUsuario(idUsuario: number, datos: { email: string | null; passwordHash: string | null }): void {
  consultas.actualizarUsuario.run({ ...datos, idUsuario });
}

// Borra en cascada su fotógrafo, con sus portfolios, colecciones y fotos.
export function eliminarUsuario(idUsuario: number): void {
  consultas.eliminarUsuario.run(idUsuario);
}

export function usuarioExiste(usuario: string): boolean {
  return consultas.usuarioExiste.get(usuario) !== undefined;
}

// El administrador de la aplicación (siempre existe: lo crea la migración a la versión 11). Solo
// para services/administrador.service.ts, que nunca devuelve el hash.
export interface AdministradorFila {
  idUsuario: number;
  usuario: string;
  passwordHash: string;
  // null = todavía no ha entrado nunca (primer uso pendiente)
  fechaUltimoAcceso: string | null;
}

export function obtenerAdministrador(): AdministradorFila {
  return consultas.administrador.get() as AdministradorFila;
}

export function cambiarContrasenya(idUsuario: number, passwordHash: string): void {
  consultas.cambiarContrasenya.run({ idUsuario, passwordHash });
}

export function registrarAcceso(idUsuario: number): void {
  consultas.registrarAcceso.run(idUsuario);
}

// ---------------- Configuración de la aplicación ----------------

export function leerModoMantenimiento(): boolean {
  const fila = consultas.modoMantenimiento.get() as { modoMantenimiento: number } | undefined;
  return fila?.modoMantenimiento === 1;
}

export function guardarModoMantenimiento(activo: boolean): void {
  consultas.cambiarModoMantenimiento.run(activo ? 1 : 0);
}

// Solo los recursos cuya visibilidad ha elegido el administrador (los demás, la de indice.json).
export function leerVisibilidadRecursos(): { recurso: string; visible: boolean }[] {
  return (consultas.visibilidadRecursos.all() as { recurso: string; visible: number }[]).map((f) => ({
    recurso: f.recurso,
    visible: f.visible === 1,
  }));
}

export function guardarVisibilidadRecurso(recurso: string, visible: boolean): void {
  consultas.cambiarVisibilidadRecurso.run({ recurso, visible: visible ? 1 : 0 });
}

// ---------------- Sesiones ----------------
// Solo para services/sesion.service.ts. Se guarda el hash del token, nunca el token.

// identificador: nombre de usuario o correo (si contiene "@").
export function usuarioParaIniciarSesion(identificador: string): { idUsuario: number; passwordHash: string | null } | undefined {
  const consulta = identificador.includes('@') ? consultas.usuarioPorEmail : consultas.usuarioPorUsuario;
  return consulta.get(identificador) as { idUsuario: number; passwordHash: string | null } | undefined;
}

export type Tema = 'oscuro' | 'claro';

export interface UsuarioSesionFila {
  idUsuario: number;
  usuario: string;
  email: string | null;
  rol: 'usuario' | 'administrador';
  temaPreferido: Tema | null;
  fotoActualizada: string | null;
  // null si el usuario no es fotógrafo (p. ej. el administrador)
  nombreInformal: string | null;
  nombreInformalNormalizado: string | null;
}

export function obtenerUsuarioSesion(idUsuario: number): UsuarioSesionFila | undefined {
  return consultas.usuarioSesion.get(idUsuario) as UsuarioSesionFila | undefined;
}

// Las columnas del fotógrafo son null si el usuario no es fotógrafo.
export interface PerfilFila {
  idUsuario: number;
  usuario: string;
  email: string | null;
  rol: 'usuario' | 'administrador';
  temaPreferido: Tema | null;
  fotoActualizada: string | null;
  fechaCreacion: string;
  fechaUltimoAcceso: string | null;
  tieneContrasenya: number;
  idFotografo: number | null;
  nombreInformal: string | null;
  nombreInformalNormalizado: string | null;
  nombre: string | null;
  primerApellido: string | null;
  segundoApellido: string | null;
  descripcion: string | null;
  portfolioCount: number;
  collectionCount: number;
}

export function obtenerPerfil(idUsuario: number): PerfilFila | undefined {
  return consultas.perfil.get(idUsuario) as PerfilFila | undefined;
}

// tema null = sin preferencia.
export function guardarTemaPreferido(idUsuario: number, tema: Tema | null): void {
  consultas.guardarTemaPreferido.run({ idUsuario, tema });
}

// "Editar cuenta" (services/sesion.service.ts, que valida antes el nombre).
export function cambiarNombreUsuario(idUsuario: number, usuario: string): void {
  consultas.cambiarNombreUsuario.run({ idUsuario, usuario });
}

// Hash de la contraseña del usuario (null si no tiene), para comprobar la actual al cambiarla.
export function passwordHashDe(idUsuario: number): string | null {
  return (consultas.passwordHashDe.get(idUsuario) as { passwordHash: string | null } | undefined)?.passwordHash ?? null;
}

// Solo para services/foto-perfil.service.ts, que guarda o borra el fichero. fecha null = sin foto.
export function guardarFotoActualizada(idUsuario: number, fecha: string | null): void {
  consultas.guardarFotoActualizada.run({ idUsuario, fecha });
}

export function insertarSesion(idUsuario: number, tokenHash: string, fechaExpiracion: string): void {
  consultas.eliminarSesionesCaducadas.run();
  consultas.insertarSesion.run({ idUsuario, tokenHash, fechaExpiracion });
}

export function idUsuarioDeSesion(tokenHash: string): number | undefined {
  return (consultas.sesionVigente.get(tokenHash) as { idUsuario: number } | undefined)?.idUsuario;
}

export function eliminarSesion(tokenHash: string): void {
  consultas.eliminarSesion.run(tokenHash);
}

// Cierra las demás sesiones del usuario (p. ej. al cambiar su contraseña), salvo la indicada.
export function eliminarOtrasSesiones(idUsuario: number, tokenHashActual: string): void {
  consultas.eliminarOtrasSesiones.run(idUsuario, tokenHashActual);
}

// Cierra todas las sesiones del usuario (al restablecer su contraseña con el enlace del correo).
export function eliminarSesionesDe(idUsuario: number): void {
  consultas.eliminarSesionesDe.run(idUsuario);
}

// ---------------- Recuperación de la contraseña ----------------
// Solo para services/recuperacion.service.ts. Se guarda el hash del token, nunca el token.

export interface UsuarioParaRecuperarFila {
  idUsuario: number;
  email: string;
  // null si el usuario no es fotógrafo (p. ej. el administrador)
  nombre: string | null;
}

// El email se compara sin distinguir mayúsculas (la columna es COLLATE NOCASE).
export function usuarioParaRecuperar(email: string): UsuarioParaRecuperarFila | undefined {
  return consultas.usuarioParaRecuperar.get(email) as UsuarioParaRecuperarFila | undefined;
}

export function guardarRecuperacion(idUsuario: number, tokenHash: string, fechaExpiracion: string): void {
  consultas.eliminarRecuperacionesCaducadas.run();
  consultas.guardarRecuperacion.run({ idUsuario, tokenHash, fechaExpiracion });
}

export function idUsuarioDeRecuperacion(tokenHash: string): number | undefined {
  return (consultas.recuperacionVigente.get(tokenHash) as { idUsuario: number } | undefined)?.idUsuario;
}

export function recuperacionReciente(idUsuario: number, segundos: number): boolean {
  return consultas.recuperacionReciente.get({ idUsuario, segundos }) !== undefined;
}

export function eliminarRecuperacion(idUsuario: number): void {
  consultas.eliminarRecuperacion.run(idUsuario);
}

// ---------------- Fotógrafos ----------------

export interface NuevoFotografo {
  idUsuario: number;
  nombreInformal: string;
  nombreInformalNormalizado: string;
  nombre: string;
  primerApellido: string;
  segundoApellido: string | null;
  descripcion: string;
}

// Solo para crearFotografo() (services/fotografo.service.ts), que valida antes las reglas de
// negocio y crea el usuario y la carpeta del fotógrafo en la misma transacción.
export function insertarFotografo(fotografo: NuevoFotografo): number {
  return Number(consultas.insertarFotografo.run(fotografo).lastInsertRowid);
}

// Incluye, de su usuario, el email y si tiene contraseña.
export interface FotografoEdicion {
  idFotografo: number;
  idUsuario: number;
  nombreInformal: string;
  nombreInformalNormalizado: string;
  nombre: string;
  primerApellido: string;
  segundoApellido: string | null;
  email: string | null;
  descripcion: string;
  tieneContrasenya: boolean;
  // null = sin foto de perfil
  fotoActualizada: string | null;
}

export function obtenerFotografoEdicion(segmento: string): FotografoEdicion | undefined {
  const fila = consultas.fotografoEdicion.get(segmento) as (Omit<FotografoEdicion, 'tieneContrasenya'> & { tieneContrasenya: number }) | undefined;
  return fila && { ...fila, tieneContrasenya: fila.tieneContrasenya === 1 };
}

export interface DatosActualizacionFotografo {
  nombreInformal: string;
  nombreInformalNormalizado: string;
  nombre: string;
  primerApellido: string;
  segundoApellido: string | null;
  descripcion: string;
}

// Solo para editarFotografo() (services/fotografo.service.ts), que valida las reglas de negocio y
// mantiene la carpeta del fotógrafo en la misma transacción. Los datos de su cuenta se guardan con
// actualizarUsuario(). Para eliminar un fotógrafo se elimina su usuario (eliminarUsuario).
export function actualizarFotografo(idFotografo: number, datos: DatosActualizacionFotografo): void {
  consultas.actualizarFotografo.run({ ...datos, idFotografo });
}

export function numeroPortfolios(idFotografo: number): number {
  return (consultas.numeroPortfolios.get(idFotografo) as { n: number }).n;
}

export interface DatosPortfolio {
  nombre: string;
  nombreNormalizado: string;
  descripcion: string | null;
}

// Solo para services/portfolio.service.ts, que valida las reglas de negocio y crea, renombra o
// elimina la carpeta del portfolio en la misma transacción.
export function insertarPortfolio(idFotografo: number, datos: DatosPortfolio): number {
  return Number(consultas.insertarPortfolio.run({ ...datos, idFotografo }).lastInsertRowid);
}

export function actualizarPortfolio(idPortfolio: number, datos: DatosPortfolio): void {
  consultas.actualizarPortfolio.run({ ...datos, id: idPortfolio });
}

export function eliminarPortfolio(idPortfolio: number): void {
  consultas.eliminarPortfolio.run(idPortfolio);
}

export function numeroColecciones(idPortfolio: number): number {
  return (consultas.numeroColecciones.get(idPortfolio) as { n: number }).n;
}

export interface DatosColeccion {
  nombre: string;
  nombreNormalizado: string;
  descripcion: string | null;
  tags: string[];
}

function guardarTags(idColeccion: number, tags: string[]): void {
  consultas.borrarTagsColeccion.run(idColeccion);
  tags.forEach((tag, i) => consultas.insertarTagColeccion.run(idColeccion, tag, i));
}

// Solo para services/coleccion.service.ts, que valida las reglas de negocio y crea, renombra o elimina
// la carpeta dla colección en la misma transacción. Deben llamarse dentro de enTransaccion (los tags
// se guardan aparte dla colección).
export function insertarColeccion(idPortfolio: number, { tags, ...datos }: DatosColeccion): number {
  const idColeccion = Number(consultas.insertarColeccion.run({ ...datos, idPortfolio }).lastInsertRowid);
  guardarTags(idColeccion, tags);
  return idColeccion;
}

export function actualizarColeccion(idColeccion: number, { tags, ...datos }: DatosColeccion): void {
  consultas.actualizarColeccion.run({ ...datos, id: idColeccion });
  guardarTags(idColeccion, tags);
}

export function eliminarColeccion(idColeccion: number): void {
  consultas.eliminarColeccion.run(idColeccion);
}

export function cambiarOrdenPortfolio(idPortfolio: number, orden: number): void {
  consultas.cambiarOrdenPortfolio.run({ idPortfolio, orden });
}

// idFoto null: sin portada elegida (la portada es la primera foto).
export function cambiarFotoPortada(idColeccion: number, idFoto: number | null): void {
  consultas.cambiarFotoPortada.run({ idColeccion, idFoto });
}

export function cambiarColeccionPortada(idPortfolio: number, idColeccion: number | null): void {
  consultas.cambiarColeccionPortada.run({ idPortfolio, idColeccion });
}

export function cambiarVisibilidadPortfolio(idPortfolio: number, visibilidad: Visibilidad): void {
  consultas.cambiarVisibilidadPortfolio.run({ idPortfolio, visibilidad });
}

export function cambiarVisibilidadColeccion(idColeccion: number, visibilidad: Visibilidad): void {
  consultas.cambiarVisibilidadColeccion.run({ idColeccion, visibilidad });
}

export function cambiarOrdenColeccion(idColeccion: number, orden: number): void {
  consultas.cambiarOrdenColeccion.run({ idColeccion, orden });
}

export function numeroFotos(idColeccion: number): number {
  return (consultas.numeroFotos.get(idColeccion) as { n: number }).n;
}
