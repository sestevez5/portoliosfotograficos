import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, vi } from 'vitest';
import { DescripcionAmpliable } from './descripcion-ampliable';

const COMPLETA = 'Retratos de boda en Galicia, siempre con luz natural.';

@Component({
  imports: [DescripcionAmpliable],
  template: `<app-descripcion-ampliable etiqueta="Portfolio" titulo="Bodas" texto="${COMPLETA}" />`,
})
class Anfitrion {}

@Component({
  imports: [DescripcionAmpliable],
  template: `<app-descripcion-ampliable etiqueta="Colección" titulo="Mar" texto="${COMPLETA}" [lineas]="2" />`,
})
class AnfitrionDosLineas {}

describe('DescripcionAmpliable', () => {
  afterEach(() => vi.restoreAllMocks());

  // jsdom no calcula tamaños: se simula el ancho del texto (scrollWidth) y el que tiene (clientWidth).
  const crear = async (anchoTexto: number, anchoDisponible: number) => {
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(anchoTexto);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(anchoDisponible);
    const fixture = TestBed.createComponent(Anfitrion);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  };
  const verMas = (elemento: HTMLElement) =>
    [...elemento.querySelectorAll('button')].find((boton) => boton.textContent?.trim() === 'Ver más');

  it('en dos líneas, ofrece "Ver más" solo si no caben (por su alto)', async () => {
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(90);
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(45);
    const fixture = TestBed.createComponent(AnfitrionDosLineas);
    await fixture.whenStable();
    fixture.detectChanges();
    const elemento: HTMLElement = fixture.nativeElement;
    expect(elemento.querySelector('.descripcion--varias')).not.toBeNull();
    expect(verMas(elemento)).toBeDefined();

    vi.restoreAllMocks();
    const cabe = TestBed.createComponent(AnfitrionDosLineas);
    await cabe.whenStable();
    expect(verMas(cabe.nativeElement)).toBeUndefined();
  });

  it('si cabe en la línea, la muestra sin "Ver más"', async () => {
    const elemento: HTMLElement = (await crear(200, 300)).nativeElement;
    expect(elemento.querySelector('.descripcion__texto')!.textContent).toBe(COMPLETA);
    expect(verMas(elemento)).toBeUndefined();
  });

  it('si no cabe, ofrece "Ver más", que la abre entera con la etiqueta, el nombre y "Cerrar"', async () => {
    const fixture = await crear(600, 300);
    const elemento: HTMLElement = fixture.nativeElement;
    verMas(elemento)!.click();
    await fixture.whenStable();

    const dialogo = elemento.querySelector('dialog')!;
    expect(dialogo.hasAttribute('open')).toBe(true);
    expect(dialogo.querySelector('.confirmacion__etiqueta')!.textContent).toBe('Portfolio');
    expect(dialogo.querySelector('.confirmacion__titulo')!.textContent).toBe('Bodas');
    expect(dialogo.querySelector('.confirmacion__mensaje')!.textContent).toBe(COMPLETA);

    [...dialogo.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Cerrar')!.click();
    await fixture.whenStable();
    expect(dialogo.hasAttribute('open')).toBe(false);
  });
});
