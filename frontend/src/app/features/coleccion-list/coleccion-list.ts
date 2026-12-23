import { Component, computed, effect, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { CatalogoService, esAccesoRestringido } from '../../core/services/catalogo';
import { SeoService } from '../../core/services/seo';
import { SesionService } from '../../core/services/sesion';
import { VistaLimpiaService, consultaHaciaDentro, esVistaLimpia } from '../../core/services/vista-limpia';
import { PortfolioAcciones } from '../../shared/portfolio-acciones/portfolio-acciones';
import { FotoReducida } from '../../shared/foto-reducida/foto-reducida';
import { DescripcionAmpliable } from '../../shared/descripcion-ampliable/descripcion-ampliable';
import { MarcaVisibilidad } from '../../shared/visibilidad/marca-visibilidad';
import { AccesoRestringido } from '../../shared/visibilidad/acceso-restringido';
import { Compartir } from '../../shared/compartir/compartir';
import { PortfolioDetalle } from '../../core/models/catalogo.model';
import { VolverService } from '../../core/services/volver';

@Component({
  imports: [RouterLink, PortfolioAcciones, DescripcionAmpliable, FotoReducida, MarcaVisibilidad, AccesoRestringido, NgTemplateOutlet, Compartir],
  selector: 'app-coleccion-list',
  styleUrl: './coleccion-list.scss',
  templateUrl: './coleccion-list.html',
})
export class ColeccionList {
  private readonly route = inject(ActivatedRoute);
  private readonly catalogoService = inject(CatalogoService);
  private readonly router = inject(Router);
  protected readonly sesion = inject(SesionService);
  // Los enlaces de vuelta abren la página de destino como se vio por última vez (limpia o no).
  protected readonly vistas = inject(VistaLimpiaService);

  // Vista limpia (/:fotografo/:portfolio?limpia=true): sin enlace de vuelta, etiqueta (número de
  // colecciones) ni mantenimiento. Las colecciones se abren en su página normal: ?limpia=true solo lo
  // escribe el usuario, la navegación nunca lo añade.
  protected readonly vistaLimpia = toSignal(this.route.queryParamMap.pipe(map(esVistaLimpia)), {
    initialValue: esVistaLimpia(this.route.snapshot.queryParamMap),
  });

  protected readonly segmentoFotografo = toSignal(this.route.paramMap.pipe(map((params) => params.get('fotografo')!)));

  // Si es un portfolio bloqueado para quien mira (existe, pero no puede entrar).
  protected readonly restringido = signal(false);

  // undefined = cargando, null = portfolio no encontrado para ese fotógrafo (o restringido)
  protected readonly portfolio = toSignal(
    this.route.paramMap.pipe(
      switchMap((params) => {
        this.restringido.set(false);
        return this.catalogoService.getPortfolio(params.get('fotografo')!, params.get('portfolio')!).pipe(
          catchError((error) => {
            this.restringido.set(esAccesoRestringido(error));
            return of(null);
          }),
        );
      }),
    ),
  );

  // Desde la vista limpia, sus enlaces llevan a la vista limpia de la página de destino.
  protected readonly haciaDentro = computed(() => consultaHaciaDentro(this.vistaLimpia()));

  // Si se muestran compartir, editar, eliminar y gestionar: solo a quien puede gestionarlo y nunca en la
  // vista limpia, la del enlace de compartir, que se ve como la vería cualquiera que no sea su autor.
  protected readonly gestiona = computed(() => !this.vistaLimpia() && this.sesion.puedeGestionar(this.segmentoFotografo() ?? null));

  // En la vista limpia, sin las colecciones ocultas (solo las recibe su autor o el administrador).
  protected readonly portfolioVisto = computed(() => {
    const portfolio = this.portfolio();
    if (!portfolio || !this.vistaLimpia()) return portfolio;
    return { ...portfolio, colecciones: portfolio.colecciones.filter((c) => c.visibilidad !== 'oculto') };
  });

  // Fotos del portfolio: las de las colecciones que recibe quien mira (las ocultas no le llegan).
  protected totalFotos(portfolio: PortfolioDetalle): number {
    return portfolio.colecciones.reduce((total, coleccion) => total + coleccion.photoCount, 0);
  }

  constructor() {
    // Enlace de vuelta, en la fila del logo del fotógrafo (app.html; core/services/volver.ts).
    const fijarVolver = inject(VolverService).registrar();
    // Siempre (también si el portfolio no existe o está bloqueado: entonces, sin el nombre del
    // fotógrafo), salvo en la vista limpia (la de compartir) si no se llegó desde la vista limpia del
    // fotógrafo: se puede volver dentro de lo compartido, pero no salir de ello.
    effect(() => {
      const portfolio = this.portfolio();
      const ruta = ['/', this.segmentoFotografo()!];
      const queryParams = this.vistas.consulta(ruta);
      if (portfolio === undefined || (this.vistaLimpia() && !queryParams)) return fijarVolver(null);
      const texto = 'Volver a la lista de portfolios de {fotografo}';
      fijarVolver({ texto, ruta, queryParams });
    });

    // Título, descripción y URL canónica de la página (core/services/seo.ts).
    const seo = inject(SeoService);
    effect(() => {
      const portfolio = this.portfolio();
      if (portfolio) {
        seo.portfolio(portfolio);
      } else if (portfolio === null) {
        if (this.restringido()) {
          seo.restringida();
        } else {
          seo.noEncontrada();
        }
      }
    });
  }

  // Tras eliminar el portfolio se vuelve a los portfolios del fotógrafo.
  protected alEliminar(): void {
    this.router.navigate(['/', this.segmentoFotografo()]);
  }
}
