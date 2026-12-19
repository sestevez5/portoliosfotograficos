// Preparación de los tests (setupFiles de "test" en angular.json).
//
// Desde Node 25, Node trae su propio localStorage global, que sin --localstorage-file no funciona
// (es undefined o lanza al usarlo) y tapa al de jsdom. Si el localStorage que hay no sirve, se pone
// uno en memoria, para que los tests no dependan de la versión de Node.

function localStorageUsable(): boolean {
  try {
    const almacen = globalThis.localStorage;
    if (!almacen) return false;
    almacen.setItem('__prueba__', '1');
    almacen.removeItem('__prueba__');
    return true;
  } catch {
    return false;
  }
}

class AlmacenEnMemoria implements Storage {
  private readonly datos = new Map<string, string>();

  get length(): number {
    return this.datos.size;
  }

  clear(): void {
    this.datos.clear();
  }

  getItem(clave: string): string | null {
    return this.datos.get(String(clave)) ?? null;
  }

  key(indice: number): string | null {
    return [...this.datos.keys()][indice] ?? null;
  }

  removeItem(clave: string): void {
    this.datos.delete(String(clave));
  }

  setItem(clave: string, valor: string): void {
    this.datos.set(String(clave), String(valor));
  }
}

if (!localStorageUsable()) {
  Object.defineProperty(globalThis, 'localStorage', {
    value: new AlmacenEnMemoria(),
    configurable: true,
    writable: true,
  });
}
