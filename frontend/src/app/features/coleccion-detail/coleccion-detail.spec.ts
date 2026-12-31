import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ColeccionDetail } from './coleccion-detail';

describe('ColeccionDetail', () => {
  let component: ColeccionDetail;
  let fixture: ComponentFixture<ColeccionDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ColeccionDetail],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: ':fotografo/:portfolio/:coleccion', component: ColeccionDetail }]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ColeccionDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('ColeccionDetail: títulos de las fotos', () => {
  it('muestra el título bajo cada foto y nada si no lo tiene', async () => {
    const params = convertToParamMap({ fotografo: 'ana-uno', portfolio: 'viajes', coleccion: 'mar' });
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [ColeccionDetail],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(params), queryParamMap: of(convertToParamMap({})), snapshot: { paramMap: params, queryParamMap: convertToParamMap({}) } },
        },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(ColeccionDetail);
    await fixture.whenStable();
    TestBed.inject(HttpTestingController)
      .match((r) => r.url.endsWith('/colecciones/mar'))
      .forEach((peticion) =>
        peticion.flush({
          nombre: 'Mar',
          nombreNormalizado: 'mar',
          visibilidad: 'visible',
          visible: true,
          tags: [],
          portfolio: { nombre: 'Viajes', nombreNormalizado: 'viajes' },
          fotografo: { nombreInformal: 'Ana Uno', nombreInformalNormalizado: 'ana-uno' },
          fotos: [
            { nombreFichero: 'a.avif', titulo: 'Amanecer en la ría', orden: 0, url: '/photos/a.avif' },
            { nombreFichero: 'b.avif', orden: 1, url: '/photos/b.avif' },
          ],
        }),
      );
    await fixture.whenStable();

    const raiz = fixture.nativeElement as HTMLElement;
    const titulos = [...raiz.querySelectorAll('.photo-grid__foto')].map((f) => f.querySelector('.photo-grid__titulo .descripcion__texto')?.textContent?.trim() ?? null);
    expect(titulos).toEqual(['Amanecer en la ría', null]);
    expect(raiz.textContent).not.toContain('Sin título');
  });
});
