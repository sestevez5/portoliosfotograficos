import type { RequestHandler } from 'express';
import { EnMantenimiento } from '../errores.js';
import { enMantenimiento } from '../services/configuracion.service.js';
import { esAdministrador } from './autorizacion.js';

// Modo mantenimiento (ver services/configuracion.service.ts): mientras está activado, a quien no es el
// administrador se le responde 503 (EnMantenimiento, gestionar-errores.ts), salvo en lo que necesita
// la web para mostrar el aviso y para que el administrador pueda entrar: el estado de la aplicación,
// "Acerca de" y la sesión (al iniciarla, quien no es el administrador recibe también el 503: ver
// POST /api/sesion).
const LIBRES_API = new Set(['GET /estado', 'GET /acerca-de', 'GET /sesion', 'POST /sesion', 'DELETE /sesion']);

// Para la API (al principio de catalogoRouter): req.path es relativo a /api.
export const cerrarApiEnMantenimiento: RequestHandler = (req, _res, next) => {
  if (LIBRES_API.has(`${req.method} ${req.path}`) || !enMantenimiento() || esAdministrador(req)) {
    next();
    return;
  }
  next(new EnMantenimiento());
};

// Para todo lo demás que sirve el backend (las fotos en /photos).
export const cerrarEnMantenimiento: RequestHandler = (req, _res, next) => {
  next(enMantenimiento() && !esAdministrador(req) ? new EnMantenimiento() : undefined);
};
