import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { UsuarioSesion } from '../../core/models/catalogo.model';
import { SesionService } from '../../core/services/sesion';
import { ColeccionList } from './coleccion-list';

const PORTFOLIO = {
  nombre: 'Viajes',
  nombreNormalizado: 'viajes',
  visibilidad: 'visible',
  visible: true,
  fotografo: { nombreInformal: 'Ana Uno', nombreInformalNormalizado: 'ana-uno' },
  colecciones: [
    { nombre: 'Mar', nombreNormalizado: 'mar', coverPhotoUrl: '', photoCount: 0, visibilidad: 'visible', visible: true, tags: [] },
    { nombre: 'Río', nombreNormalizado: 'rio', coverPhotoUrl: '', photoCount: 0, visibilidad: 'visible', visible: true, tags: [] },
  ],
};

describe('ColeccionList', () => {
  let fixture: ComponentFixture<ColeccionList>;

  const crear = async (usuario: UsuarioSesion | null) => {
    await TestBed.configureTestingModule({
      imports: [ColeccionList],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ fotografo: 'ana-uno', portfolio: 'viajes' })),
            queryParamMap: of(convertToParamMap({})),
            snapshot: { paramMap: convertToParamMap({ fotografo: 'ana-uno', portfolio: 'viajes' }), queryParamMap: convertToParamMap({}) },
          },
        },
      ],
    }).compileComponents();
    TestBed.inject(SesionService).usuario.set(usuario);
    fixture = TestBed.createComponent(ColeccionList);
    await fixture.whenStable();
    TestBed.inject(HttpTestingController)
      .match((r) => r.url.endsWith('/api/fotografos/ana-uno/portfolios/viajes'))
      .forEach((peticion) => peticion.flush(PORTFOLIO));
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  };
  const textos = (elemento: HTMLElement, selector: string) =>
    [...elemento.querySelectorAll(selector)].map((e) => e.textContent?.trim());

  it('a su dueño le ofrece "Gestionar colecciones" (no "+ Nueva colección", que está dentro), y las tarjetas no tienen "Editar" ni "Eliminar"', async () => {
    const elemento = await crear({
      usuario: 'ana',
      rol: 'usuario',
      fotografo: { nombreInformal: 'Ana Uno', nombreInformalNormalizado: 'ana-uno', logoUrl: '' },
    } as UsuarioSesion);
    expect(textos(elemento, '.cabecera-barra__titulo')).toEqual(['Colecciones']);
    expect(textos(elemento, '.cabecera-barra a')).toEqual(['Gestionar colecciones']);
    expect(elemento.querySelectorAll('app-coleccion-acciones').length).toBe(0);
    // Solo los del propio portfolio, en la cabecera.
    expect(textos(elemento, 'a, button').filter((t) => t === 'Editar' || t === 'Eliminar')).toEqual(['Editar', 'Eliminar']);
  });

  it('a otro usuario no le ofrece gestionar ni añadir colecciones', async () => {
    const elemento = await crear({
      usuario: 'bea',
      rol: 'usuario',
      fotografo: { nombreInformal: 'Bea', nombreInformalNormalizado: 'bea', logoUrl: '' },
    } as UsuarioSesion);
    expect(textos(elemento, '.cabecera-barra__titulo')).toEqual(['Colecciones']);
    expect(elemento.querySelectorAll('.cabecera-barra a').length).toBe(0);
    expect(textos(elemento, 'a, button').filter((t) => t === 'Editar' || t === 'Eliminar')).toEqual([]);
  });
});
