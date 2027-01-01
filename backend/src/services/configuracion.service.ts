import {
  guardarModoMantenimiento,
  guardarVisibilidadRecurso,
  leerModoMantenimiento,
  leerVisibilidadRecursos,
} from '../db/catalogo.repository.js';
import { enOperacion, exigir } from '../reglas/index.js';

// Configuración de la aplicación que cambia el administrador desde «Administración» (/admin). Las
// rutas comprueban antes que quien lo pide es el administrador.
//
// Modo mantenimiento: mientras está activado, solo el administrador puede usar la aplicación. A los
// demás la API les responde 503 (routes/mantenimiento.ts) y la web les muestra solo el aviso de
// mantenimiento. Siguen funcionando la consulta del estado, "Acerca de" y la sesión, para que el
// administrador pueda entrar (en la web, por /admin/entrar).
//
// Visibilidad de los recursos: qué recursos de la sección «Recursos» ven todos y cuáles solo el
// administrador. La lista de recursos es de la web (public/recursos/indice.json, con "oculto" como
// valor inicial): aquí solo se guarda lo que ha elegido el administrador para cada uno.

export interface VisibilidadRecurso {
  recurso: string;
  visible: boolean;
}

// El id de un recurso: el nombre de su fichero, sin mayúsculas, tildes ni espacios (como en la web).
const ID_RECURSO = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function enMantenimiento(): boolean {
  return leerModoMantenimiento();
}

export function cambiarModoMantenimiento(activo: boolean): void {
  enOperacion('CAMBIAR_MODO_MANTENIMIENTO', { accion: activo ? 'Activar' : 'Desactivar' }, () => {
    guardarModoMantenimiento(activo);
  });
}

export function visibilidadRecursos(): VisibilidadRecurso[] {
  return leerVisibilidadRecursos();
}

export function cambiarVisibilidadRecurso(recurso: string, visible: boolean): void {
  enOperacion('CAMBIAR_VISIBILIDAD_RECURSO', { recurso }, () => {
    exigir(ID_RECURSO.test(recurso), 'RECURSO_NO_VALIDO', { recurso });
    guardarVisibilidadRecurso(recurso, visible);
  });
}
