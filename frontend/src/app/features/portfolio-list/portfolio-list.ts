import { Component, computed, effect, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { FotografoDetalle, nombreCompleto } from '../../core/models/catalogo.model';
import { CatalogoService } from '../../core/services/catalogo';
import { SesionService } from '../../core/services/sesion';
import { SeoService } from '../../core/services/seo';
import { consultaHaciaDentro, esVistaLimpia } from '../../core/services/vista-limpia';
import { FotografoAcciones } from '../../shared/fotografo-acciones/fotografo-acciones';
import { DescripcionAmpliable } from '../../shared/descripcion-ampliable/descripcion-ampliable';
import { MarcaVisibilidad } from '../../shared/visibilidad/marca-visibilidad';
import { FotoReducida } from '../../shared/foto-reducida/foto-reducida';
import { Compartir } from '../../shared/compartir/compartir';
import { VolverService } from '../../core/services/volver';

@Component({
  imports: [RouterLink, FotografoAcciones, DescripcionAmpliable, FotoReducida, MarcaVisibilidad, NgTemplateOutlet, Compartir],
  selector: 'app-portfolio-list',
  styleUrl: './portfolio-list.scss',
  templateUrl: './portfolio-list.html',
})
export class PortfolioList {
  private readonly route = inject(ActivatedRoute);
  private readonly catalogoService = inject(CatalogoService);
  private readonly router = inject(Router);
  protected readonly sesion = inject(SesionService);

  protected readonly nombreCompleto = nombreCompleto;

  // Colecciones del fotógrafo: las de los portfolios que recibe quien mira.
  protected totalColecciones(fotografo: FotografoDetalle): number {
    return fotografo.portfolios.reduce((total, portfolio) => total + portfolio.collectionCount, 0);
  }

  // Fotos del fotógrafo: las de esas colecciones.
  protected totalFotos(fotografo: FotografoDetalle): number {
    return fotografo.portfolios.reduce((total, portfolio) => total + portfolio.photoCount, 0);
  }

  // Vista limpia (/:fotografo?limpia=true): sin enlace de vuelta, etiqueta (número de portfolios), número
  // de colecciones, marcas de oculto ni mantenimiento. Los portfolios se abren en su página normal:
  // ?limpia=true solo lo escribe el usuario, la navegación nunca lo añade.
  protected readonly vistaLimpia = toSignal(this.route.queryParamMap.pipe(map(esVistaLimpia)), {
    initialValue: esVistaLimpia(this.route.snapshot.queryParamMap),
  });


  // undefined = cargando, null = fotógrafo no encontrado
  protected readonly fotografo = toSignal(
    this.route.paramMap.pipe(
      switchMap((params) =>
        this.catalogoService.getFotografo(params.get('fotografo')!).pipe(catchError(() => of(null))),
      ),
    ),
  );

  // Desde la vista limpia, sus enlaces llevan a la vista limpia de la página de destino.
  protected readonly haciaDentro = computed(() => consultaHaciaDentro(this.vistaLimpia()));

  // Si se muestran compartir, editar, eliminar y gestionar: solo a quien puede gestionarlo y nunca en la
  // vista limpia, la del enlace de compartir, que se ve como la vería cualquiera que no sea su autor.
  protected readonly gestiona = computed(() => !this.vistaLimpia() && this.sesion.puedeGestionar(this.fotografo()?.nombreInformalNormalizado ?? null));

  // En la vista limpia, sin los portfolios ocultos (solo los recibe su autor o el administrador).
  protected readonly fotografoVisto = computed(() => {
    const fotografo = this.fotografo();
    if (!fotografo || !this.vistaLimpia()) return fotografo;
    return { ...fotografo, portfolios: fotografo.portfolios.filter((p) => p.visibilidad !== 'oculto') };
  });

  constructor() {
    // Enlace de vuelta, en la fila del logo del fotógrafo (app.html; core/services/volver.ts).
    const fijarVolver = inject(VolverService).registrar();
    // Siempre, salvo en la vista limpia (la de compartir), aunque no exista el fotógrafo.
    effect(() => fijarVolver(this.vistaLimpia() ? null : { texto: 'Volver a la lista de fotógrafos', ruta: ['/'] }));

    // Título, descripción y URL canónica de la página (core/services/seo.ts).
    const seo = inject(SeoService);
    effect(() => {
      const fotografo = this.fotografo();
      if (fotografo) {
        seo.fotografo(fotografo);
      } else if (fotografo === null) {
        seo.noEncontrada();
      }
    });
  }

  protected alEliminar(): void {
    this.router.navigate(['/']);
  }
}
