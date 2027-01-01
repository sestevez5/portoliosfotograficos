import { Component, DestroyRef, inject } from '@angular/core';
import { AdministracionService } from '../../core/services/administracion';
import { MENSAJE_MANTENIMIENTO } from '../../core/services/mantenimiento';

// Lo único que ve quien no es el administrador mientras la aplicación está en modo mantenimiento (lo
// pinta app.html en lugar de la página). Cada minuto pregunta si sigue así y, cuando termina, recarga
// la página para mostrarla con normalidad.
const CADA_MS = 60_000;

@Component({
  selector: 'app-aviso-mantenimiento',
  styleUrl: './aviso-mantenimiento.scss',
  template: `
    <main class="aviso-mantenimiento">
      <p class="aviso-mantenimiento__marca">Portfolios fotográficos<span>.</span></p>
      <p class="aviso-mantenimiento__mensaje" role="status">{{ mensaje }}</p>
    </main>
  `,
})
export class AvisoMantenimiento {
  protected readonly mensaje = MENSAJE_MANTENIMIENTO;

  constructor() {
    const administracion = inject(AdministracionService);
    const temporizador = setInterval(() => {
      administracion.consultarEstado().subscribe((estado) => {
        if (estado && !estado.mantenimiento) {
          window.location.reload();
        }
      });
    }, CADA_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(temporizador));
  }
}
