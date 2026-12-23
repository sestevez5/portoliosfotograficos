import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { ColeccionDetalle, Foto } from '../../core/models/catalogo.model';
import { CatalogoService, esAccesoRestringido } from '../../core/services/catalogo';
import { SeoService } from '../../core/services/seo';
import { SesionService } from '../../core/services/sesion';
import { VistaLimpiaService, esVistaLimpia } from '../../core/services/vista-limpia';
import { ColeccionAcciones } from '../../shared/coleccion-acciones/coleccion-acciones';
import { Lightbox } from '../../shared/lightbox/lightbox';
import { FotoReducida } from '../../shared/foto-reducida/foto-reducida';
import { DescripcionAmpliable } from '../../shared/descripcion-ampliable/descripcion-ampliable';
import { MarcaVisibilidad } from '../../shared/visibilidad/marca-visibilidad';
import { AccesoRestringido } from '../../shared/visibilidad/acceso-restringido';
import { Compartir } from '../../shared/compartir/compartir';
import { VolverService } from '../../core/services/volver';

@Component({
  imports: [RouterLink, Lightbox, ColeccionAcciones, DescripcionAmpliable, FotoReducida, MarcaVisibilidad, AccesoRestringido, Compartir],
  selector: 'app-coleccion-detail',
  styleUrl: './coleccion-detail.scss',
  templateUrl: './coleccion-detail.html',
})
export class ColeccionDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly catalogoService = inject(CatalogoService);
  private readonly router = inject(Router);
  protected readonly sesion = inject(SesionService);
  // Los enlaces de vuelta abren la página de destino como se vio por última vez (limpia o no).
  protected readonly vistas = inject(VistaLimpiaService);

  // Vista limpia (/:fotografo/:portfolio/:coleccion?limpia=true): sin enlace de vuelta, etiqueta (número de
  // fotos) ni mantenimiento.
  protected readonly vistaLimpia = toSignal(this.route.queryParamMap.pipe(map(esVistaLimpia)), {
    initialValue: esVistaLimpia(this.route.snapshot.queryParamMap),
  });

  protected readonly segmentoFotografo = toSignal(this.route.paramMap.pipe(map((params) => params.get('fotografo')!)));

  // Si es una colección bloqueada (o de un portfolio bloqueado) para quien mira.
  protected readonly restringido = signal(false);

  // undefined = cargando, null = colección no encontrada en ese portfolio (o restringida)
  protected readonly coleccion = toSignal(
    this.route.paramMap.pipe(
      switchMap((params) => {
        this.restringido.set(false);
        return this.catalogoService
          .getColeccionDePortfolio(params.get('fotografo')!, params.get('portfolio')!, params.get('coleccion')!)
          .pipe(
            catchError((error) => {
              this.restringido.set(esAccesoRestringido(error));
              return of(null);
            }),
          );
      }),
    ),
  );

  protected readonly lightboxIndex = signal<number | null>(null);

  // Texto alternativo de cada foto (lectores de pantalla y buscadores de imágenes): su título, o su
  // número si no tiene, con la colección y el fotógrafo ("La ola · Mar · Ana").
  protected textoAlternativo(foto: Foto, coleccion: ColeccionDetalle, indice: number): string {
    return [foto.titulo ?? `Foto ${indice + 1}`, coleccion.nombre, coleccion.fotografo.nombreInformal].join(' · ');
  }

  protected openLightbox(index: number): void {
    this.lightboxIndex.set(index);
  }

  protected closeLightbox(): void {
    this.lightboxIndex.set(null);
  }

  // Si se muestran compartir, editar, eliminar y gestionar: solo a quien puede gestionarlo y nunca en la
  // vista limpia, la del enlace de compartir, que se ve como la vería cualquiera que no sea su autor.
  protected readonly gestiona = computed(() => !this.vistaLimpia() && this.sesion.puedeGestionar(this.segmentoFotografo() ?? null));

  constructor() {
    // Enlace de vuelta, en la fila del logo del fotógrafo (app.html; core/services/volver.ts).
    const fijarVolver = inject(VolverService).registrar();
    // Siempre (también si la colección no existe o está bloqueada: entonces, sin el nombre del
    // portfolio), salvo en la vista limpia (la de compartir) si no se llegó desde la vista limpia del
    // portfolio: se puede volver dentro de lo compartido, pero no salir de ello.
    effect(() => {
      const coleccion = this.coleccion();
      const segmentoPortfolio = coleccion?.portfolio.nombreNormalizado ?? this.route.snapshot.paramMap.get('portfolio')!;
      const ruta = ['/', this.segmentoFotografo()!, segmentoPortfolio];
      const queryParams = this.vistas.consulta(ruta);
      if (coleccion === undefined || (this.vistaLimpia() && !queryParams)) return fijarVolver(null);
      const texto = coleccion ? `Volver al portfolio "${coleccion.portfolio.nombre}"` : 'Volver al portfolio';
      fijarVolver({ texto, ruta, queryParams });
    });

    // Título, descripción y URL canónica de la página (core/services/seo.ts).
    const seo = inject(SeoService);
    effect(() => {
      const coleccion = this.coleccion();
      if (coleccion) {
        seo.coleccion(coleccion);
      } else if (coleccion === null) {
        if (this.restringido()) {
          seo.restringida();
        } else {
          seo.noEncontrada();
        }
      }
    });
  }

  // Tras eliminar la colección se vuelve a las colecciones de su portfolio.
  protected alEliminar(portfolio: string): void {
    this.router.navigate(['/', this.segmentoFotografo(), portfolio]);
  }
}
