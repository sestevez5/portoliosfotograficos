import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { SesionService } from '../../core/services/sesion';
import { ColeccionGestion } from './coleccion-gestion';

const coleccion = (nombre: string, nombreNormalizado: string) => ({
  nombre,
  nombreNormalizado,
  coverPhotoUrl: '',
  photoCount: 0,
  visibilidad: 'visible',
  visible: true,
  tags: [],
});

describe('ColeccionGestion', () => {
  it('cada colección tiene "Editar" (que vuelve aquí) y "Eliminar", que la quita de la lista', async () => {
    await TestBed.configureTestingModule({
      imports: [ColeccionGestion],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ fotografo: 'ana-uno', portfolio: 'viajes' }) } } },
      ],
    }).compileComponents();
    TestBed.inject(SesionService).usuario.set({ usuario: 'admin', rol: 'administrador' });
    const fixture = TestBed.createComponent(ColeccionGestion);
    const http = TestBed.inject(HttpTestingController);
    const elemento: HTMLElement = fixture.nativeElement;
    http
      .expectOne((r) => r.method === 'GET' && r.url.endsWith('/api/fotografos/ana-uno/portfolios/viajes'))
      .flush({ nombre: 'Viajes', nombreNormalizado: 'viajes', visibilidad: 'visible', coleccionPortada: 'mar', colecciones: [coleccion('Mar', 'mar'), coleccion('Río', 'rio')] });
    await fixture.whenStable();

    const nueva = [...elemento.querySelectorAll<HTMLAnchorElement>('a')].find((a) => a.textContent?.trim() === '+ Nueva colección');
    expect(nueva?.getAttribute('href')).toBe('/gestion/ana-uno/portfolios/viajes/colecciones/nuevo?desde=gestion');

    const editar = [...elemento.querySelectorAll<HTMLAnchorElement>('a')].filter((a) => a.textContent?.trim() === 'Editar');
    expect(editar.length).toBe(2);
    expect(editar[0].getAttribute('href')).toBe('/gestion/ana-uno/portfolios/viajes/colecciones/mar/editar?desde=gestion');

    const eliminar = [...elemento.querySelectorAll<HTMLButtonElement>('button')].filter((b) => b.textContent?.trim() === 'Eliminar');
    expect(eliminar.length).toBe(2);
    eliminar[0].click();
    http.expectOne((r) => r.method === 'DELETE' && r.url.endsWith('/portfolios/viajes/colecciones/mar')).flush(null, { status: 204, statusText: 'No Content' });
    await fixture.whenStable();
    expect(elemento.querySelectorAll('figure').length).toBe(1);
    const nombres = [...elemento.querySelectorAll('.tarjeta__nombre')].map((n) => n.textContent?.trim());
    expect(nombres).toEqual(['Río']);
  });
});
