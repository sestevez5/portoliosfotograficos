import { DestroyRef, Service, inject, signal } from '@angular/core';
import { Params } from '@angular/router';

// Enlace de vuelta ("← Volver al portfolio …"…) de la página que se está viendo.
export interface EnlaceVolver {
  // " de {fotografo}" se sustituye por " de <nombreInformal>" del fotógrafo de la página (el del logo)
  // o, si no lo hay, se quita (textoEnlace()).
  texto: string;
  ruta: string | readonly unknown[];
  queryParams?: Params | null;
}

// Las páginas no pintan su enlace de vuelta: lo dejan aquí (las de fotógrafo, portfolio y colección
// con registrar(); las demás con <app-enlace-volver>, shared/enlace-volver/) y app.html lo muestra
// en la fila del logo del fotógrafo, a la izquierda, para aprovechar el alto.
@Service()
export class VolverService {
  readonly enlace = signal<EnlaceVolver | null>(null);

  // Para usar en el constructor de la página: devuelve la función con la que fija (o quita, con
  // null) su enlace; al destruirse la página lo quita, salvo que otra ya haya puesto el suyo.
  registrar(): (enlace: EnlaceVolver | null) => void {
    let propio: EnlaceVolver | null = null;
    inject(DestroyRef).onDestroy(() => {
      if (propio && this.enlace() === propio) this.enlace.set(null);
    });
    return (enlace) => {
      propio = enlace;
      this.enlace.set(enlace);
    };
  }
}

// Texto que se muestra: con el nombre del fotógrafo de la página, entre comillas, en lugar de {fotografo}.
export function textoEnlace(texto: string, nombreFotografo: string | null | undefined): string {
  return texto.replace(/ de \{fotografo\}/, nombreFotografo ? ` de "${nombreFotografo}"` : '');
}
