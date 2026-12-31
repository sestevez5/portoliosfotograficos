import { DOCUMENT, Service, effect, inject, signal } from '@angular/core';

const CLAVE = 'marco';

// Marco de las fotos de una colección (miniaturas de su página y visor a pantalla completa): sin
// marco por defecto o con uno de tres grosores. Con marco, data-marco="fino" | "medio" | "grueso" en
// <html>, y las fotos llevan un borde del color --color-marco (el opuesto al fondo del tema: blanco en
// el oscuro, negro en el claro) y del grosor --marco-miniatura / --marco-visor de styles.scss.
// Se elige en la franja superior (shared/selector-marco/, solo en la página de una colección) y se
// recuerda en este navegador (localStorage); index.html la aplica antes de pintar, como el tema.
export type Marco = 'sin' | 'fino' | 'medio' | 'grueso';

const MARCOS: readonly Marco[] = ['sin', 'fino', 'medio', 'grueso'];

@Service()
export class MarcoService {
  private readonly documento = inject(DOCUMENT);

  readonly marco = signal<Marco>(leerGuardado());

  constructor() {
    effect(() => {
      const marco = this.marco();
      const raiz = this.documento.documentElement;
      if (marco === 'sin') {
        delete raiz.dataset['marco'];
      } else {
        raiz.dataset['marco'] = marco;
      }
      try {
        localStorage.setItem(CLAVE, marco);
      } catch {
        // Sin almacenamiento (p. ej. navegación privada estricta): dura hasta recargar.
      }
    });
  }

  elegir(marco: Marco): void {
    this.marco.set(marco);
  }
}

function leerGuardado(): Marco {
  try {
    const guardado = localStorage.getItem(CLAVE);
    // "con" es el valor de antes de los grosores: era el grosor medio.
    if (guardado === 'con') return 'medio';
    return MARCOS.includes(guardado as Marco) ? (guardado as Marco) : 'sin';
  } catch {
    return 'sin';
  }
}
