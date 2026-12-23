import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { UsuarioSesion } from '../../core/models/catalogo.model';
import { SesionService } from '../../core/services/sesion';
import { PortfolioList } from './portfolio-list';

const FOTOGRAFO = {
  nombreInformal: 'Ana Uno',
  nombreInformalNormalizado: 'ana-uno',
  nombre: 'Ana',
  primerApellido: 'Uno',
  descripcion: '',
  logoUrl: '',
  portfolios: [
    { nombre: 'Viajes', nombreNormalizado: 'viajes', coverPhotoUrl: '', collectionCount: 0, visibilidad: 'visible', visible: true },
    { nombre: 'Bodas', nombreNormalizado: 'bodas', coverPhotoUrl: '', collectionCount: 0, visibilidad: 'visible', visible: true },
  ],
};

describe('PortfolioList', () => {
  const crear = async (usuario: UsuarioSesion | null) => {
    await TestBed.configureTestingModule({
      imports: [PortfolioList],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ fotografo: 'ana-uno' })),
            queryParamMap: of(convertToParamMap({})),
            snapshot: { paramMap: convertToParamMap({ fotografo: 'ana-uno' }), queryParamMap: convertToParamMap({}) },
          },
        },
      ],
    }).compileComponents();
    TestBed.inject(SesionService).usuario.set(usuario);
    const fixture = TestBed.createComponent(PortfolioList);
    await fixture.whenStable();
    TestBed.inject(HttpTestingController)
      .match((r) => r.url.endsWith('/api/fotografos/ana-uno'))
      .forEach((peticion) => peticion.flush(FOTOGRAFO));
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  };
  const textos = (elemento: HTMLElement, selector: string) =>
    [...elemento.querySelectorAll(selector)].map((e) => e.textContent?.trim());

  it('a su dueño le ofrece "Gestionar portfolios" (no "+ Nuevo portfolio", que está dentro), y las tarjetas no tienen "Editar" ni "Eliminar"', async () => {
    const elemento = await crear({
      usuario: 'ana',
      rol: 'usuario',
      fotografo: { nombreInformal: 'Ana Uno', nombreInformalNormalizado: 'ana-uno', logoUrl: '' },
    } as UsuarioSesion);
    expect(textos(elemento, '.cabecera-barra__titulo')).toEqual(['Portfolios']);
    expect(textos(elemento, '.cabecera-barra a')).toEqual(['Gestionar portfolios']);
    expect(elemento.querySelectorAll('app-portfolio-acciones').length).toBe(0);
    // Solo los del propio fotógrafo, en la cabecera.
    expect(textos(elemento, 'a, button').filter((t) => t === 'Editar' || t === 'Eliminar')).toEqual(['Editar', 'Eliminar']);
  });

  it('a otro usuario no le ofrece gestionar ni añadir portfolios', async () => {
    const elemento = await crear(null);
    expect(textos(elemento, '.cabecera-barra__titulo')).toEqual(['Portfolios']);
    expect(elemento.querySelectorAll('.cabecera-barra a').length).toBe(0);
    expect(textos(elemento, 'a, button').filter((t) => t === 'Editar' || t === 'Eliminar')).toEqual([]);
  });
});
