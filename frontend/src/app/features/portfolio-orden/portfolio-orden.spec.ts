import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { SesionService } from '../../core/services/sesion';
import { PortfolioOrden } from './portfolio-orden';

const portfolio = (nombre: string, nombreNormalizado: string) => ({
  nombre,
  nombreNormalizado,
  coverPhotoUrl: '',
  collectionCount: 0,
  visibilidad: 'visible',
  visible: true,
});

describe('PortfolioOrden', () => {
  it('cada portfolio tiene "Editar" (que vuelve aquí) y "Eliminar", que lo quita de la lista', async () => {
    await TestBed.configureTestingModule({
      imports: [PortfolioOrden],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ fotografo: 'ana-uno' }) } } },
      ],
    }).compileComponents();
    TestBed.inject(SesionService).usuario.set({ usuario: 'admin', rol: 'administrador' });
    const fixture = TestBed.createComponent(PortfolioOrden);
    const http = TestBed.inject(HttpTestingController);
    const elemento: HTMLElement = fixture.nativeElement;
    http
      .expectOne((r) => r.method === 'GET' && r.url.endsWith('/api/fotografos/ana-uno'))
      .flush({
        nombreInformal: 'Ana Uno',
        nombreInformalNormalizado: 'ana-uno',
        nombre: 'Ana',
        primerApellido: 'Uno',
        descripcion: '',
        logoUrl: '',
        portfolios: [portfolio('Viajes', 'viajes'), portfolio('Bodas', 'bodas')],
      });
    await fixture.whenStable();

    const nuevo = [...elemento.querySelectorAll<HTMLAnchorElement>('a')].find((a) => a.textContent?.trim() === '+ Nuevo portfolio');
    expect(nuevo?.getAttribute('href')).toBe('/gestion/ana-uno/portfolios/nuevo?desde=gestion');

    const editar = [...elemento.querySelectorAll<HTMLAnchorElement>('a')].filter((a) => a.textContent?.trim() === 'Editar');
    expect(editar.length).toBe(2);
    expect(editar[0].getAttribute('href')).toBe('/gestion/ana-uno/portfolios/viajes/editar?desde=gestion');

    const eliminar = [...elemento.querySelectorAll<HTMLButtonElement>('button')].filter((b) => b.textContent?.trim() === 'Eliminar');
    expect(eliminar.length).toBe(2);
    eliminar[0].click();
    http.expectOne((r) => r.method === 'DELETE' && r.url.endsWith('/api/fotografos/ana-uno/portfolios/viajes')).flush(null, { status: 204, statusText: 'No Content' });
    await fixture.whenStable();
    expect(elemento.querySelectorAll('figure').length).toBe(1);
  });
});
