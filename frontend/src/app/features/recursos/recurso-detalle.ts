import { Component, DestroyRef, ElementRef, ViewEncapsulation, afterRenderEffect, inject, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { SeoService } from '../../core/services/seo';
import { MarcaVisibilidad } from '../../shared/visibilidad/marca-visibilidad';
import { RecursosService, RecursoVisible } from './recursos';

interface Pagina {
  recurso: RecursoVisible;
  contenido: SafeHtml;
}

// Un recurso de la sección «Recursos» (/recursos/<id>): su título y su contenido, el fragmento HTML de
// public/recursos/contenido/<id>.html insertado en la página (ver recursos.ts).
//
// Sin encapsulación de estilos: el contenido llega como HTML y no lleva los atributos con los que
// Angular limita los estilos de un componente. Todos sus selectores cuelgan de .recurso-detalle.
//
// El fragmento puede traer sus propios <style> (con los selectores limitados a un contenedor suyo,
// para no afectar al resto de la web) y <script>, que se ejecutan al mostrarlo (los <script>
// insertados con innerHTML no se ejecutan solos). Los enlaces internos (href="#seccion") bajan a su
// sección sin salir de la página (con <base href="/"> irían a la portada).
@Component({
  encapsulation: ViewEncapsulation.None,
  imports: [RouterLink, MarcaVisibilidad],
  selector: 'app-recurso-detalle',
  styleUrl: './recurso-detalle.scss',
  templateUrl: './recurso-detalle.html',
})
export class RecursoDetalle {
  private readonly recursos = inject(RecursosService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly seo = inject(SeoService);

  private readonly contenedor = viewChild<ElementRef<HTMLElement>>('contenido');

  constructor() {
    // La estética común de los recursos (public/recursos/estilos.css), solo mientras se ve uno.
    const estilos = cargarEstilos();
    inject(DestroyRef).onDestroy(() => estilos.remove());

    // Cada vez que se pinta un contenido nuevo, se ejecutan sus scripts.
    afterRenderEffect(() => {
      const elemento = this.contenedor()?.nativeElement;
      if (this.pagina() && elemento) {
        ejecutarScripts(elemento);
      }
    });
  }

  protected irASeccion(evento: MouseEvent): void {
    const enlace = (evento.target as Element).closest('a');
    const destino = enlace?.getAttribute('href');
    if (!destino?.startsWith('#') || destino.length < 2) {
      return;
    }
    evento.preventDefault();
    document.getElementById(decodeURIComponent(destino.slice(1)))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // undefined = cargando, null = no existe (o no se ha podido cargar).
  protected readonly pagina = toSignal<Pagina | null>(
    inject(ActivatedRoute).paramMap.pipe(
      map((params) => params.get('recurso') ?? ''),
      switchMap((id) =>
        this.recursos.recurso(id).pipe(
          switchMap((recurso) =>
            recurso
              ? this.recursos.contenido(recurso.id).pipe(
                  // El contenido es de la propia web (está en el repositorio), no de los usuarios: se
                  // inserta sin que Angular le quite nada (estilos en línea, atributos…).
                  map((html) => ({ recurso, contenido: this.sanitizer.bypassSecurityTrustHtml(html) })),
                )
              : of(null),
          ),
          tap((pagina) => (pagina ? this.seo.recurso(pagina.recurso) : this.seo.noEncontrada())),
          catchError(() => {
            this.seo.noEncontrada();
            return of(null);
          }),
        ),
      ),
    ),
  );
}

function cargarEstilos(): HTMLLinkElement {
  const enlace = document.createElement('link');
  enlace.rel = 'stylesheet';
  enlace.href = '/recursos/estilos.css';
  document.head.appendChild(enlace);
  return enlace;
}

// Sustituye cada <script> del contenido por uno nuevo con el mismo código, que el navegador sí ejecuta.
function ejecutarScripts(elemento: HTMLElement): void {
  elemento.querySelectorAll('script').forEach((viejo) => {
    const nuevo = document.createElement('script');
    for (const atributo of Array.from(viejo.attributes)) {
      nuevo.setAttribute(atributo.name, atributo.value);
    }
    nuevo.textContent = viejo.textContent;
    viejo.replaceWith(nuevo);
  });
}
