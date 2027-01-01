import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, shareReplay, tap } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { CambioContrasenya, EstadoAplicacion, PrimerUso } from '../models/catalogo.model';
import { MantenimientoService } from './mantenimiento';
import { SesionService } from './sesion';

// Administrador de la aplicación ("admin"): primer uso y «Administración».
//
// Primer uso: mientras el administrador no ha entrado nunca, el guard primerUsoPendiente lleva a la
// pantalla de bienvenida.
//
// «Administración» (/admin): el modo mantenimiento (MantenimientoService) y qué recursos ven todos.
@Service()
export class AdministracionService {
  private readonly http = inject(HttpClient);
  private readonly sesion = inject(SesionService);
  private readonly mantenimiento = inject(MantenimientoService);
  private readonly baseUrl = `${API_BASE_URL}/api`;

  // El estado se pregunta al backend una vez al arrancar (lo espera el guard primerUsoPendiente) y se
  // recuerda. El primer uso solo puede pasar de pendiente a completado, y eso lo hace
  // completarPrimerUso(); el modo mantenimiento se sigue en MantenimientoService.
  private primerUso: boolean | null = null;
  private estadoInicial: Observable<EstadoAplicacion | null> | null = null;

  // Consulta el estado ahora mismo (null si no se puede: p. ej. el backend no responde).
  consultarEstado(): Observable<EstadoAplicacion | null> {
    return this.http.get<EstadoAplicacion>(`${this.baseUrl}/estado`).pipe(
      tap((estado) => this.mantenimiento.activo.set(estado.mantenimiento)),
      catchError(() => {
        this.mantenimiento.activo.update((activo) => activo ?? false);
        return of(null);
      }),
    );
  }

  // Si no se puede consultar no se bloquea la navegación.
  primerUsoPendiente(): Observable<boolean> {
    if (this.primerUso !== null) {
      return of(this.primerUso);
    }
    this.estadoInicial ??= this.consultarEstado().pipe(shareReplay(1));
    return this.estadoInicial.pipe(
      map((estado) => estado?.primerUso ?? false),
      tap((pendiente) => (this.primerUso = pendiente)),
    );
  }

  // Si las credenciales no son correctas o la contraseña nueva no vale, el backend responde 422
  // con la regla incumplida. Si va bien, el administrador queda con la sesión iniciada.
  completarPrimerUso(datos: PrimerUso): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/admin/primer-uso`, datos).pipe(
      tap(() => {
        this.primerUso = false;
        this.sesion.cargar();
      }),
    );
  }

  cambiarContrasenya(datos: CambioContrasenya): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/admin/contrasenya`, datos);
  }

  // Activa o desactiva el modo mantenimiento (solo el administrador; 403 si no lo es).
  cambiarModoMantenimiento(activo: boolean): Observable<void> {
    return this.http
      .put<void>(`${this.baseUrl}/admin/mantenimiento`, { activo })
      .pipe(tap(() => this.mantenimiento.activo.set(activo)));
  }

  // Que un recurso lo vean todos (visible) o solo el administrador.
  cambiarVisibilidadRecurso(recurso: string, visible: boolean): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/admin/recursos/${encodeURIComponent(recurso)}/visibilidad`, { visible });
  }
}
