import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { ReglaNegocioIncumplida } from '../../core/models/catalogo.model';
import { AdministracionService } from '../../core/services/administracion';
import { MENSAJE_MANTENIMIENTO, MantenimientoService } from '../../core/services/mantenimiento';
import { Confirmacion } from '../../shared/confirmacion/confirmacion';
import { EnlaceDeVuelta } from '../../shared/enlace-volver/enlace-volver';
import { RecursosService, RecursoVisible } from '../recursos/recursos';

// «Administración» (/admin, solo el administrador; opción del menú del usuario): el modo mantenimiento,
// qué recursos ven todos y enlaces a las demás páginas del administrador.
@Component({
  imports: [RouterLink, Confirmacion, EnlaceDeVuelta],
  selector: 'app-administracion',
  styleUrl: './administracion.scss',
  templateUrl: './administracion.html',
})
export class Administracion {
  private readonly administracion = inject(AdministracionService);
  private readonly recursosService = inject(RecursosService);
  protected readonly mantenimiento = inject(MantenimientoService);
  protected readonly mensajeMantenimiento = MENSAJE_MANTENIMIENTO;

  protected readonly confirmandoMantenimiento = signal(false);
  protected readonly cambiandoMantenimiento = signal(false);
  protected readonly error = signal<string | null>(null);

  // undefined = cargando, null = no se han podido cargar.
  protected readonly recursos = signal<RecursoVisible[] | null | undefined>(undefined);
  // El recurso cuya visibilidad se está guardando.
  protected readonly guardandoRecurso = signal<string | null>(null);

  constructor() {
    this.administracion.consultarEstado().subscribe();
    this.recursosService.todos().subscribe({
      next: (lista) => this.recursos.set(lista),
      error: () => this.recursos.set(null),
    });
  }

  // Activarlo se confirma antes (deja fuera a todos los demás); desactivarlo, no.
  protected pedirCambioMantenimiento(): void {
    if (this.mantenimiento.activo()) {
      this.cambiarMantenimiento(false);
    } else {
      this.confirmandoMantenimiento.set(true);
    }
  }

  protected cambiarMantenimiento(activo: boolean): void {
    this.confirmandoMantenimiento.set(false);
    this.cambiandoMantenimiento.set(true);
    this.error.set(null);
    this.administracion.cambiarModoMantenimiento(activo).subscribe({
      next: () => this.cambiandoMantenimiento.set(false),
      error: (respuesta: HttpErrorResponse) => {
        this.cambiandoMantenimiento.set(false);
        this.error.set(mensajeDeError(respuesta, 'No se ha podido cambiar el modo mantenimiento.'));
      },
    });
  }

  protected cambiarVisibilidad(recurso: RecursoVisible, visible: boolean): void {
    this.guardandoRecurso.set(recurso.id);
    this.error.set(null);
    this.administracion.cambiarVisibilidadRecurso(recurso.id, visible).subscribe({
      next: () => {
        this.guardandoRecurso.set(null);
        this.recursos.update((lista) => lista?.map((r) => (r.id === recurso.id ? { ...r, visible } : r)));
      },
      error: (respuesta: HttpErrorResponse) => {
        this.guardandoRecurso.set(null);
        // Vuelve a mostrar la que tenía.
        this.recursos.update((lista) => lista?.map((r) => ({ ...r })));
        this.error.set(mensajeDeError(respuesta, `No se ha podido cambiar la visibilidad de «${recurso.titulo}».`));
      },
    });
  }
}

function mensajeDeError(respuesta: HttpErrorResponse, porDefecto: string): string {
  const regla = respuesta.status === 422 ? (respuesta.error as ReglaNegocioIncumplida) : null;
  return regla?.message ?? porDefecto;
}
