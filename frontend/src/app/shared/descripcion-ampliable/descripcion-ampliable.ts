import { Component, DestroyRef, ElementRef, afterRenderEffect, computed, inject, input, signal, viewChild } from '@angular/core';
import { Notificacion } from '../notificacion/notificacion';

// Descripción de un portfolio o una colección en "lineas" líneas (una en el pie de las tarjetas de
// portfolio; dos en la cabecera de la página del portfolio y de la colección): se ve lo que quepa
// y, si no cabe entera, acaba en puntos suspensivos y a la derecha aparece "Ver más", que la abre
// completa en un diálogo modal con la etiqueta ("Portfolio", "Colección"), el nombre y "Cerrar". Se vuelve a medir al cambiar el texto o el ancho disponible (girar el móvil,
// redimensionar la ventana). Sirve igual con ratón que en una pantalla táctil.
@Component({
  imports: [Notificacion],
  selector: 'app-descripcion-ampliable',
  styleUrl: './descripcion-ampliable.scss',
  template: `
    <p class="descripcion" [class.descripcion--varias]="lineas() > 1" [style]="{ '--lineas': lineas() }">
      <span #linea class="descripcion__texto" [class.descripcion-artistica]="artistica()">{{ completa() }}</span>
      @if (recortada()) {
        <button type="button" class="descripcion__mas" aria-haspopup="dialog" (click)="abierta.set(true)">Ver más</button>
      }
    </p>
    <app-notificacion
      [abierto]="abierta()"
      [etiqueta]="etiqueta()"
      [titulo]="titulo()"
      [mensaje]="completa()"
      boton="Cerrar"
      (cerrado)="abierta.set(false)"
    />
  `,
})
export class DescripcionAmpliable {
  readonly texto = input.required<string>();
  // Nombre del portfolio (título del diálogo).
  readonly titulo = input.required<string>();
  // Qué es, p. ej. "Portfolio" (encima del título del diálogo).
  readonly etiqueta = input.required<string>();
  // Líneas que ocupa como máximo.
  readonly lineas = input(1);
  // Con la letra de las descripciones del fotógrafo (descripcion-artistica, en styles.scss), solo en
  // el texto: ni "Ver más" ni el diálogo la heredan.
  readonly artistica = input(false);

  protected readonly abierta = signal(false);
  // Si el texto no cabe en la línea (y se ve cortado con puntos suspensivos).
  protected readonly recortada = signal(false);
  protected readonly completa = computed(() => this.texto().trim());

  private readonly linea = viewChild.required<ElementRef<HTMLElement>>('linea');

  constructor() {
    // Cortado si su ancho (en una línea) o su alto (en varias) es mayor que el que tiene (con 1 px de
    // margen por redondeos).
    const medir = () => {
      const elemento = this.linea().nativeElement;
      this.recortada.set(elemento.scrollWidth > elemento.clientWidth + 1 || elemento.scrollHeight > elemento.clientHeight + 1);
    };
    afterRenderEffect(() => {
      this.completa();
      this.lineas();
      medir();
    });

    if (typeof ResizeObserver === 'function') {
      const observador = new ResizeObserver(() => medir());
      afterRenderEffect(() => observador.observe(this.linea().nativeElement));
      inject(DestroyRef).onDestroy(() => observador.disconnect());
    }
  }
}
