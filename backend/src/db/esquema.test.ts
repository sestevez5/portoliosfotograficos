import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import Database from 'better-sqlite3';

// Creación de la base de datos (db/conexion.ts): cada prueba abre su propia BD en una carpeta
// temporal.
const datos = mkdtempSync(path.join(tmpdir(), 'portfolio-esquema-'));
process.env.DATOS_DIR = datos;
const { abrirBaseDatos } = await import('./conexion.js');
const { verificarContrasenya } = await import('../utils/contrasenya.js');

after(() => {
  try {
    rmSync(datos, { recursive: true, force: true });
  } catch {
    // se limpiará con el resto de temporales del sistema
  }
});

const nueva = (nombre: string) => abrirBaseDatos(path.join(datos, `${nombre}.db`));
const cuenta = (db: Database.Database, tabla: string) => (db.prepare(`SELECT count(*) AS n FROM ${tabla}`).get() as { n: number }).n;

test('una BD nueva se crea con el esquema actual, solo con el administrador y en su primer uso', () => {
  const db = nueva('nueva');
  assert.equal(db.pragma('user_version', { simple: true }), 21);
  const tablas = (db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").all() as { name: string }[]).map((t) => t.name);
  assert.deepEqual(tablas, ['coleccionTags', 'colecciones', 'configuracion', 'fotografos', 'fotos', 'portfolios', 'recuperacionesContrasenya', 'sesiones', 'usuarios', 'visibilidadRecursos']);

  const administrador = db.prepare('SELECT idUsuario, usuario, passwordHash, rol, fechaUltimoAcceso FROM usuarios').get() as {
    idUsuario: number;
    usuario: string;
    passwordHash: string;
    rol: string;
    fechaUltimoAcceso: string | null;
  };
  assert.equal(cuenta(db, 'usuarios'), 1);
  assert.equal(administrador.usuario, 'admin');
  assert.equal(administrador.rol, 'administrador');
  assert.ok(verificarContrasenya('admin', administrador.passwordHash));
  assert.equal(administrador.fechaUltimoAcceso, null);
  assert.equal(db.pragma('foreign_keys', { simple: true }), 1);
  db.close();
});

test('volver a abrirla no la recrea ni duplica al administrador', () => {
  nueva('reabrir').close();
  const db = nueva('reabrir');
  assert.equal(cuenta(db, 'usuarios'), 1);
  db.close();
});

test('una BD de otra versión del esquema no se abre (para no perder datos)', () => {
  const ruta = path.join(datos, 'otra-version.db');
  const otra = new Database(ruta);
  otra.exec('CREATE TABLE cualquiera (x); PRAGMA user_version = 14;');
  otra.close();
  assert.throws(() => abrirBaseDatos(ruta), /versión 14 del esquema y la aplicación espera la 21/);
});

test('una BD de la versión 15 se migra a la actual conservando sus datos', () => {
  const ruta = path.join(datos, 'version-15.db');
  // Una BD de la versión 15 es la actual sin la columna portfolios.idColeccionPortada.
  const v15 = new Database(ruta);
  v15.exec(`CREATE TABLE portfolios (idPortfolio INTEGER PRIMARY KEY, nombre TEXT NOT NULL);
    CREATE TABLE colecciones (idColeccion INTEGER PRIMARY KEY);
    CREATE TABLE fotos (idFoto INTEGER PRIMARY KEY, nombreFichero TEXT NOT NULL);
    INSERT INTO portfolios (nombre) VALUES ('Viajes');
    INSERT INTO fotos (nombreFichero) VALUES ('mar.avif');
    PRAGMA user_version = 15;`);
  v15.close();

  const db = abrirBaseDatos(ruta);
  assert.equal(db.pragma('user_version', { simple: true }), 21);
  // Lo que ya había sigue visible para todos.
  assert.deepEqual(db.prepare('SELECT nombre, idColeccionPortada, visibilidad FROM portfolios').all(), [
    { nombre: 'Viajes', idColeccionPortada: null, visibilidad: 'visible' },
  ]);
  // Las fotos ya guardadas no tienen metadatos.
  assert.deepEqual(db.prepare('SELECT nombreFichero, metadatos FROM fotos').all(), [{ nombreFichero: 'mar.avif', metadatos: null }]);
  db.close();
});

test('de la versión 18 a la 19, lo oculto sigue oculto y lo demás pasa a visible', () => {
  const ruta = path.join(datos, 'version-18.db');
  const v18 = new Database(ruta);
  v18.exec(`CREATE TABLE portfolios (idPortfolio INTEGER PRIMARY KEY, nombre TEXT NOT NULL, visible INTEGER NOT NULL DEFAULT 1 CHECK (visible IN (0, 1)));
    CREATE TABLE colecciones (idColeccion INTEGER PRIMARY KEY, nombre TEXT NOT NULL, visible INTEGER NOT NULL DEFAULT 1 CHECK (visible IN (0, 1)));
    INSERT INTO portfolios (nombre, visible) VALUES ('Viajes', 1), ('Bodas', 0);
    INSERT INTO colecciones (nombre, visible) VALUES ('Mar', 0), ('Monte', 1);
    PRAGMA user_version = 18;`);
  v18.close();

  const db = abrirBaseDatos(ruta);
  assert.equal(db.pragma('user_version', { simple: true }), 21);
  assert.deepEqual(db.prepare('SELECT nombre, visibilidad FROM portfolios ORDER BY idPortfolio').all(), [
    { nombre: 'Viajes', visibilidad: 'visible' },
    { nombre: 'Bodas', visibilidad: 'oculto' },
  ]);
  assert.deepEqual(db.prepare('SELECT nombre, visibilidad FROM colecciones ORDER BY idColeccion').all(), [
    { nombre: 'Mar', visibilidad: 'oculto' },
    { nombre: 'Monte', visibilidad: 'visible' },
  ]);
  assert.throws(() => db.prepare("UPDATE portfolios SET visibilidad = 'medio'").run(), /CHECK constraint failed/);
  db.close();
});

test('solo puede haber un administrador y el rol solo admite sus dos valores', () => {
  const db = nueva('roles');
  assert.throws(() => db.prepare("INSERT INTO usuarios (usuario, rol) VALUES ('otro', 'administrador')").run(), /UNIQUE constraint failed/);
  assert.throws(() => db.prepare("INSERT INTO usuarios (usuario, rol) VALUES ('otro', 'jefe')").run(), /CHECK constraint failed/);
  db.close();
});

test('de la versión 19 a la 20 se añade la tabla de los enlaces para recuperar la contraseña', () => {
  const ruta = path.join(datos, 'version-19.db');
  const v19 = new Database(ruta);
  v19.exec(`CREATE TABLE usuarios (idUsuario INTEGER PRIMARY KEY, usuario TEXT NOT NULL);
    INSERT INTO usuarios (usuario) VALUES ('anun');
    PRAGMA user_version = 19;`);
  v19.close();

  const db = abrirBaseDatos(ruta);
  assert.equal(db.pragma('user_version', { simple: true }), 21);
  assert.equal(cuenta(db, 'usuarios'), 1);
  assert.equal(cuenta(db, 'recuperacionesContrasenya'), 0);
  db.close();
});

test('de la versión 20 a la 21 se añaden la configuración (sin modo mantenimiento) y la visibilidad de los recursos', () => {
  const ruta = path.join(datos, 'version-20.db');
  const v20 = new Database(ruta);
  v20.exec(`CREATE TABLE usuarios (idUsuario INTEGER PRIMARY KEY, usuario TEXT NOT NULL);
    INSERT INTO usuarios (usuario) VALUES ('anun');
    PRAGMA user_version = 20;`);
  v20.close();

  const db = abrirBaseDatos(ruta);
  assert.equal(db.pragma('user_version', { simple: true }), 21);
  assert.equal(cuenta(db, 'usuarios'), 1);
  assert.deepEqual(db.prepare('SELECT idConfiguracion, modoMantenimiento FROM configuracion').all(), [
    { idConfiguracion: 1, modoMantenimiento: 0 },
  ]);
  assert.equal(cuenta(db, 'visibilidadRecursos'), 0);
  // Una sola fila de configuración, y el modo mantenimiento solo admite 0 o 1.
  assert.throws(() => db.prepare('INSERT INTO configuracion (idConfiguracion) VALUES (2)').run(), /CHECK constraint failed/);
  assert.throws(() => db.prepare('UPDATE configuracion SET modoMantenimiento = 2').run(), /CHECK constraint failed/);
  db.close();
});

test('borrar un usuario borra en cascada su fotógrafo, portfolios, colecciones, fotos, sesiones y enlaces de recuperación', () => {
  const db = nueva('cascada');
  const idUsuario = Number(db.prepare("INSERT INTO usuarios (usuario) VALUES ('anun')").run().lastInsertRowid);
  const idFotografo = db
    .prepare(
      "INSERT INTO fotografos (idUsuario, nombreInformal, nombreInformalNormalizado, nombre, primerApellido, descripcion) VALUES (?, 'Ana Uno', 'ana-uno', 'Ana', 'Uno', '')",
    )
    .run(idUsuario).lastInsertRowid;
  const idPortfolio = db.prepare("INSERT INTO portfolios (idFotografo, nombreNormalizado, nombre, orden) VALUES (?, 'viajes', 'Viajes', 0)").run(idFotografo).lastInsertRowid;
  const idColeccion = db.prepare("INSERT INTO colecciones (idPortfolio, nombreNormalizado, nombre, orden) VALUES (?, 'mar', 'Mar', 0)").run(idPortfolio).lastInsertRowid;
  db.prepare("INSERT INTO fotos (idColeccion, nombreFichero, orden) VALUES (?, '01.jpg', 1)").run(idColeccion);
  db.prepare("INSERT INTO coleccionTags (idColeccion, tag, orden) VALUES (?, 'agua', 0)").run(idColeccion);
  db.prepare("INSERT INTO sesiones (idUsuario, tokenHash, fechaExpiracion) VALUES (?, 'x', '2999-01-01')").run(idUsuario);
  db.prepare("INSERT INTO recuperacionesContrasenya (idUsuario, tokenHash, fechaExpiracion) VALUES (?, 'y', '2999-01-01')").run(idUsuario);

  db.prepare('DELETE FROM usuarios WHERE idUsuario = ?').run(idUsuario);
  for (const tabla of ['fotografos', 'portfolios', 'colecciones', 'fotos', 'coleccionTags', 'sesiones', 'recuperacionesContrasenya']) {
    assert.equal(cuenta(db, tabla), 0, tabla);
  }
  db.close();
});

test('el trigger mantiene fechaModificacion', () => {
  const db = nueva('fechas');
  db.prepare("UPDATE usuarios SET fechaModificacion = '2000-01-01T00:00:00.000Z'").run();
  db.prepare("UPDATE usuarios SET email = 'admin@x.com'").run();
  const { fechaModificacion } = db.prepare('SELECT fechaModificacion FROM usuarios').get() as { fechaModificacion: string };
  assert.ok(fechaModificacion > '2000-01-01T00:00:00.000Z');
  db.close();
});
