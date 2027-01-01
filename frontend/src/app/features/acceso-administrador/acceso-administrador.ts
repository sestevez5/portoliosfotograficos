import { Component, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SesionService } from '../../core/services/sesion';
import { PanelSesion } from '../../shared/panel-sesion/panel-sesion';

// Entrada del administrador (/admin/entrar), sobre todo con el modo mantenimiento activado: es la única
// página que la web muestra entonces a quien no es el administrador, además del aviso (no tiene
// enlace: se llega escribiendo la dirección, o desde cualquier página del administrador sin sesión,
// como /admin). Abre el panel de "Iniciar sesión" y, en cuanto el administrador ha entrado, lleva a la
// página que se pedía (?volver=) o a «Administración».
@Component({
  imports: [PanelSesion],
  selector: 'app-acceso-administrador',
  styleUrl: './acceso-administrador.scss',
  template: `
    <section class="acceso">
      <p class="acceso__marca">Portfolios fotográficos<span>.</span></p>
      <h1>Acceso del administrador</h1>
      @if (sesion.usuario() && !sesion.esAdministrador()) {
        <p>Esta página es solo para el administrador de la aplicación.</p>
      } @else {
        <button type="button" class="boton boton--principal" (click)="panelAbierto.set(true)">Iniciar sesión</button>
      }
    </section>
    <app-panel-sesion [(abierto)]="panelAbierto" />
  `,
})
export class AccesoAdministrador {
  protected readonly sesion = inject(SesionService);
  protected readonly panelAbierto = signal(false);

  constructor() {
    const router = inject(Router);
    // Solo una página de la propia web (empieza por una sola barra).
    const pedida = inject(ActivatedRoute).snapshot.queryParamMap.get('volver');
    const destino = pedida && /^\/(?!\/)/.test(pedida) ? pedida : '/admin';
    this.sesion.comprobar().subscribe(() => this.panelAbierto.set(!this.sesion.usuario()));
    effect(() => {
      if (this.sesion.esAdministrador()) {
        router.navigateByUrl(destino);
      }
    });
  }
}
