import { Component, effect, inject, input } from '@angular/core';
import { Params } from '@angular/router';
import { VolverService } from '../../core/services/volver';

// Enlace de vuelta de una página ("← Volver a …"). No pinta nada aquí: lo deja en VolverService y
// app.html lo muestra a la izquierda de la fila del logo del fotógrafo, para aprovechar el alto.
// Se quita al salir de la página (o al quitar este elemento).
@Component({
  selector: 'app-enlace-volver',
  template: '',
})
export class EnlaceDeVuelta {
  readonly ruta = input.required<string | readonly unknown[]>();
  readonly texto = input.required<string>();
  readonly queryParams = input<Params | null>(null);

  constructor() {
    const fijar = inject(VolverService).registrar();
    effect(() => fijar({ texto: this.texto(), ruta: this.ruta(), queryParams: this.queryParams() }));
  }
}
