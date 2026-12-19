import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable, map, shareReplay } from 'rxjs';

// Sección «Recursos»: recursos estáticos que forman parte de la propia web (no hay base de datos, ni
// API, ni mantenimiento desde la aplicación). Viven en public/recursos/:
// - indice.json: la lista (id, título y descripción), en el orden en que se muestran. Sin fechas: no se muestran.
// - <id>.html: el contenido de cada recurso, un fragmento HTML (sin <html>, <head> ni estilos propios)
//   que la página inserta tal cual. Las imágenes, con ruta absoluta (/recursos/imagenes/…), porque se
//   resuelven respecto a la dirección de la página.
// - estilos.css: la estética común de todos los recursos (párrafos justificados incluidos).
// Cómo se procesa y se añade un recurso: skill recursos-contenido (.claude/skills/recursos-contenido/).

export interface Recurso {
  // Su dirección (/recursos/<id>) y el nombre de su fichero (<id>.html): sin mayúsculas, tildes ni espacios.
  id: string;
  titulo: string;
  descripcion: string;
}

const CARPETA = '/recursos';

// Un id que puede ser el nombre de un fichero de la carpeta (y nada fuera de ella).
const ID_VALIDO = /^[a-z0-9]+(-[a-z0-9]+)*$/;

@Service()
export class RecursosService {
  private readonly http = inject(HttpClient);

  // La lista se pide una sola vez.
  private readonly lista$ = this.http.get<Recurso[]>(`${CARPETA}/indice.json`).pipe(shareReplay(1));

  recursos(): Observable<Recurso[]> {
    return this.lista$;
  }

  // El recurso con ese id, o null si no está en la lista.
  recurso(id: string): Observable<Recurso | null> {
    return this.lista$.pipe(map((lista) => (ID_VALIDO.test(id) ? (lista.find((r) => r.id === id) ?? null) : null)));
  }

  contenido(id: string): Observable<string> {
    return this.http.get(`${CARPETA}/${id}.html`, { responseType: 'text' });
  }
}
