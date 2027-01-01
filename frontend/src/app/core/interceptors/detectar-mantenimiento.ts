import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { MantenimientoService } from '../services/mantenimiento';

// Si la API responde 503 con tipo "mantenimiento", la aplicación ha pasado a modo mantenimiento
// (aunque al arrancar no lo estuviera): la web muestra entonces solo el aviso (ver app.ts).
export const detectarMantenimiento: HttpInterceptorFn = (peticion, siguiente) => {
  const mantenimiento = inject(MantenimientoService);
  return siguiente(peticion).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 503 && (error.error as { tipo?: string } | null)?.tipo === 'mantenimiento') {
        mantenimiento.activo.set(true);
      }
      return throwError(() => error);
    }),
  );
};
