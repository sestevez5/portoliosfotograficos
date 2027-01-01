import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import express from 'express';

// «Administración»: el modo mantenimiento (solo el administrador usa la aplicación; los demás reciben
// 503) y la visibilidad de los recursos. Solo los cambia el administrador.
const datos = mkdtempSync(path.join(tmpdir(), 'portfolio-datos-'));
process.env.DATOS_DIR = datos;
process.env.PUBLIC_URL = 'https://ejemplo.com';

const { catalogoRouter } = await import('./catalogo.routes.js');
const { seoRouter, cambiarPlantilla } = await import('./seo.routes.js');
const { cerrarEnMantenimiento } = await import('./mantenimiento.js');
const { soloFotosVisibles } = await import('./fotos-visibles.routes.js');
const { gestionarErrores } = await import('../gestionar-errores.js');
const { MENSAJE_MANTENIMIENTO } = await import('../errores.js');
const { abrirBaseDatos } = await import('../db/conexion.js');
const { fotosDir } = await import('../config/rutas.js');
const { registrarFotografo } = await import('../services/fotografo.service.js');
const { crearPortfolio } = await import('../services/portfolio.service.js');
const { crearColeccion } = await import('../services/coleccion.service.js');

cambiarPlantilla(async () => '<html><head><!-- seo --><title>x</title><!-- /seo --></head><body></body></html>');

const db = abrirBaseDatos();
const app = express();
app.use('/api', catalogoRouter);
app.use(seoRouter);
app.use('/photos', cerrarEnMantenimiento, soloFotosVisibles, express.static(fotosDir, { dotfiles: 'ignore' }));
app.use(gestionarErrores);
const servidor = app.listen(0);
const base = `http://localhost:${(servidor.address() as AddressInfo).port}`;

after(() => {
  servidor.close();
  db.close();
  try {
    rmSync(datos, { recursive: true, force: true });
  } catch {
    // se limpiará con el resto de temporales del sistema
  }
});

registrarFotografo({ usuario: 'ana', email: 'ana@x.com', contrasenya: 'secreta123', nombreInformal: 'Ana', nombre: 'Ana', primerApellido: 'Prueba' });
crearPortfolio('ana', { nombre: 'Viajes' });
crearColeccion('ana', 'viajes', { nombre: 'Mar' });
writeFileSync(path.join(fotosDir, 'ana', 'viajes', 'mar', '01.jpg'), 'foto');

const peticion = (method: string, ruta: string, cookie?: string, cuerpo?: unknown) =>
  fetch(`${base}${ruta}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie && { Cookie: cookie }) },
    ...(cuerpo !== undefined && { body: JSON.stringify(cuerpo) }),
  });

const entrar = async (usuario: string, contrasenya: string) =>
  (await peticion('POST', '/api/sesion', undefined, { usuario, contrasenya })).headers.get('set-cookie')?.split(';')[0];

const ana = (await entrar('ana', 'secreta123'))!;
const admin = (await entrar('admin', 'admin'))!;

const mantenimiento = async (activo: boolean, cookie = admin) =>
  (await peticion('PUT', '/api/admin/mantenimiento', cookie, { activo })).status;

test('el estado dice si la aplicación está en mantenimiento', async () => {
  assert.equal((await (await peticion('GET', '/api/estado')).json()).mantenimiento, false);
});

test('solo el administrador activa el modo mantenimiento', async () => {
  assert.equal((await peticion('PUT', '/api/admin/mantenimiento', undefined, { activo: true })).status, 401);
  assert.equal(await mantenimiento(true, ana), 403);
  assert.equal((await peticion('PUT', '/api/admin/mantenimiento', admin, { activo: 'si' })).status, 400);
  assert.equal((await (await peticion('GET', '/api/estado')).json()).mantenimiento, false);
});

test('en mantenimiento, solo el administrador usa la aplicación', async () => {
  assert.equal(await mantenimiento(true), 204);
  try {
    assert.equal((await (await peticion('GET', '/api/estado')).json()).mantenimiento, true);

    // Los demás, con o sin sesión: 503 con el aviso, en la API y en las fotos.
    for (const cookie of [undefined, ana]) {
      const respuesta = await peticion('GET', '/api/fotografos', cookie);
      assert.equal(respuesta.status, 503);
      assert.equal(respuesta.headers.get('retry-after'), '3600');
      assert.deepEqual(await respuesta.json(), { tipo: 'mantenimiento', message: MENSAJE_MANTENIMIENTO });
      assert.equal((await peticion('GET', '/photos/ana/viajes/mar/01.jpg', cookie)).status, 503);
    }
    // El administrador, todo.
    assert.equal((await peticion('GET', '/api/fotografos', admin)).status, 200);
    assert.equal((await peticion('GET', '/photos/ana/viajes/mar/01.jpg', admin)).status, 200);

    // Libres: "Acerca de" y la sesión, para que el administrador pueda entrar.
    assert.equal((await peticion('GET', '/api/acerca-de')).status, 200);
    assert.equal((await peticion('GET', '/api/sesion', ana)).status, 200);
    assert.ok(await entrar('admin', 'admin'));
    // Quien no es el administrador no puede iniciar sesión (y no se le deja la cookie).
    const otra = await peticion('POST', '/api/sesion', undefined, { usuario: 'ana', contrasenya: 'secreta123' });
    assert.equal(otra.status, 503);
    assert.equal(otra.headers.get('set-cookie'), null);

    // Buscadores: 503 en las páginas, robots.txt y sitemap.xml, sin indexar.
    const pagina = await peticion('GET', '/pagina/ana');
    assert.equal(pagina.status, 503);
    const html = await pagina.text();
    assert.match(html, /noindex/);
    assert.match(html, /En mantenimiento/);
    assert.equal((await peticion('GET', '/robots.txt')).status, 503);
    assert.equal((await peticion('GET', '/sitemap.xml')).status, 503);
    assert.equal((await peticion('GET', '/pagina/ana', admin)).status, 200);
  } finally {
    assert.equal(await mantenimiento(false), 204);
  }
  assert.equal((await peticion('GET', '/api/fotografos')).status, 200);
  assert.equal((await peticion('GET', '/robots.txt')).status, 200);
});

test('el administrador elige qué recursos ven todos', async () => {
  assert.deepEqual(await (await peticion('GET', '/api/recursos/visibilidad')).json(), []);
  const cambiar = (recurso: string, cuerpo: unknown, cookie = admin) =>
    peticion('PUT', `/api/admin/recursos/${recurso}/visibilidad`, cookie, cuerpo);

  assert.equal((await cambiar('nitidez', { visible: false }, ana)).status, 403);
  assert.equal((await cambiar('nitidez', { visible: 'no' })).status, 400);
  const mal = await cambiar('Mal_Recurso', { visible: true });
  assert.equal(mal.status, 422);
  assert.equal((await mal.json()).regla.codigo, 'RECURSO_NO_VALIDO');

  assert.equal((await cambiar('nitidez', { visible: false })).status, 204);
  assert.equal((await cambiar('color-rgb', { visible: true })).status, 204);
  assert.equal((await cambiar('nitidez', { visible: true })).status, 204);
  assert.deepEqual(await (await peticion('GET', '/api/recursos/visibilidad')).json(), [
    { recurso: 'color-rgb', visible: true },
    { recurso: 'nitidez', visible: true },
  ]);
});
