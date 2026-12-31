import { Component, inject } from '@angular/core';
import { Marco, MarcoService } from '../../core/services/marco';

// Selector del marco de las fotos de la franja superior, junto al del tema y con su mismo aspecto
// (sus estilos): "Sin marco" y tres grosores, cada uno dibujado como un cuadrado con el borde de ese
// grosor (fino, medio, grueso). Solo se muestra en la página de una colección (app.html).
@Component({
  selector: 'app-selector-marco',
  styleUrls: ['../selector-tema/selector-tema.scss', './selector-marco.scss'],
  template: `
    <div class="selector" role="radiogroup" aria-label="Marco de las fotos">
      @for (opcion of opciones; track opcion.marco) {
        <button
          type="button"
          role="radio"
          class="selector__opcion"
          [class.selector__opcion--grosor]="opcion.marco !== 'sin'"
          [class.selector__opcion--activa]="marco.marco() === opcion.marco"
          [attr.aria-checked]="marco.marco() === opcion.marco"
          [attr.aria-label]="opcion.titulo"
          [title]="opcion.titulo"
          (click)="marco.elegir(opcion.marco)"
        >
          @if (opcion.marco === 'sin') {
            Sin marco
          } @else {
            <span class="muestra" [class]="'muestra muestra--' + opcion.marco" aria-hidden="true"></span>
          }
        </button>
      }
    </div>
  `,
})
export class SelectorMarco {
  protected readonly marco = inject(MarcoService);

  protected readonly opciones: readonly { marco: Marco; titulo: string }[] = [
    { marco: 'sin', titulo: 'Fotos sin marco' },
    { marco: 'fino', titulo: 'Marco fino' },
    { marco: 'medio', titulo: 'Marco medio' },
    { marco: 'grueso', titulo: 'Marco grueso' },
  ];
}
