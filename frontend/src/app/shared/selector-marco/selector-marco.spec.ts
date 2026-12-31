import { TestBed } from '@angular/core/testing';
import { SelectorMarco } from './selector-marco';

describe('SelectorMarco', () => {
  beforeEach(() => {
    localStorage.removeItem('marco');
    delete document.documentElement.dataset['marco'];
  });

  const crear = async () => {
    const fixture = TestBed.createComponent(SelectorMarco);
    await fixture.whenStable();
    return fixture;
  };
  const opcion = (elemento: HTMLElement, titulo: string) =>
    [...elemento.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === titulo)!;

  it('por defecto, las fotos van sin marco', async () => {
    const elemento: HTMLElement = (await crear()).nativeElement;
    expect(opcion(elemento, 'Fotos sin marco').getAttribute('aria-checked')).toBe('true');
    expect(document.documentElement.dataset['marco']).toBeUndefined();
  });

  it('ofrece tres grosores: aplica el elegido a la página y lo recuerda; "Sin marco" lo quita', async () => {
    const fixture = await crear();
    const elemento: HTMLElement = fixture.nativeElement;

    for (const [titulo, valor] of [['Marco fino', 'fino'], ['Marco medio', 'medio'], ['Marco grueso', 'grueso']]) {
      opcion(elemento, titulo).click();
      await fixture.whenStable();
      expect(document.documentElement.dataset['marco']).toBe(valor);
      expect(localStorage.getItem('marco')).toBe(valor);
      expect(opcion(elemento, titulo).getAttribute('aria-checked')).toBe('true');
    }

    opcion(elemento, 'Fotos sin marco').click();
    await fixture.whenStable();
    expect(document.documentElement.dataset['marco']).toBeUndefined();
    expect(localStorage.getItem('marco')).toBe('sin');
  });

  it('el "con marco" guardado antes de los grosores se abre como marco medio', async () => {
    localStorage.setItem('marco', 'con');
    TestBed.resetTestingModule();
    const elemento: HTMLElement = (await crear()).nativeElement;
    expect(opcion(elemento, 'Marco medio').getAttribute('aria-checked')).toBe('true');
    expect(document.documentElement.dataset['marco']).toBe('medio');
  });
});
