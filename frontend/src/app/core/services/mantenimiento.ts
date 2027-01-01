import { Service, signal } from '@angular/core';

// El aviso que ven todos, salvo el administrador, mientras la aplicación está en modo mantenimiento.
// Es el mismo texto que responde la API (MENSAJE_MANTENIMIENTO en backend/src/errores.ts).
export const MENSAJE_MANTENIMIENTO = 'Se están realizando labores de mantenimiento. Sentimos las molestias.';

// Si la aplicación está en modo mantenimiento («Administración»). Lo fija AdministracionService al
// consultar el estado (GET /api/estado) y el interceptor detectarMantenimiento si la API responde 503
// con tipo "mantenimiento" (p. ej. porque se ha activado mientras se usaba la web). Sin dependencias,
// para poder usarlo desde un interceptor.
@Service()
export class MantenimientoService {
  // null = aún no se sabe.
  readonly activo = signal<boolean | null>(null);
}
