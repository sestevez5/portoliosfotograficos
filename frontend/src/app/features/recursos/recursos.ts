import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable, catchError, combineLatest, map, of, shareReplay, switchMap } from 'rxjs';
import { API_BASE_URL } from '../../core/config/api.config';
import { VisibilidadRecurso } from '../../core/models/catalogo.model';
import { SesionService } from '../../core/services/sesion';

// Sección «Recursos»: recursos estáticos que forman parte de la propia web. Viven en public/recursos/:
// - indice.json: la lista (id, título y descripción), en el orden en que se muestran. Sin fechas: no se muestran.
//   "oculto": true es su visibilidad inicial: mientras el administrador no elija otra, solo lo ve él.
// - <id>.html: el contenido de cada recurso, un fragmento HTML (sin <html>, <head> ni estilos propios)
//   que la página inserta tal cual. Las imágenes, con ruta absoluta (/recursos/imagenes/…), porque se
//   resuelven respecto a la dirección de la página.
// - estilos.css: la estética común de todos los recursos (párrafos justificados incluidos).
// Qué recursos ven todos lo elige el administrador en «Administración» (/admin): la API guarda su
// elección (GET /api/recursos/visibilidad) y, para los que no ha elegido, vale la de indice.json. En
// «Recursos» todos, también el administrador, ven solo los visibles; la lista completa está en
// «Administración». Desde allí el administrador puede abrir uno oculto para revisarlo (con la marca
// «Oculto»); a los demás, la dirección de uno oculto les responde «no encontrado».
// Cómo se procesa y se añade un recurso: skill recursos-contenido (.claude/skills/recursos-contenido/).

export interface Recurso {
  // Su dirección (/recursos/<id>) y el nombre de su fichero (<id>.html): sin mayúsculas, tildes ni espacios.
  id: string;
  titulo: string;
  descripcion: string;
  // Visibilidad inicial: oculto mientras el administrador no lo haga visible.
  oculto?: boolean;
}

// Un recurso con su visibilidad efectiva: la que ha elegido el administrador o, si no ha elegido, la
// de indice.json.
export interface RecursoVisible extends Recurso {
  visible: boolean;
}

const CARPETA = '/recursos';

// Un id que puede ser el nombre de un fichero de la carpeta (y nada fuera de ella).
const ID_VALIDO = /^[a-z0-9]+(-[a-z0-9]+)*$/;

@Service()
export class RecursosService {
  private readonly http = inject(HttpClient);
  private readonly sesion = inject(SesionService);

  // La lista se pide una sola vez (es un fichero de la web, que solo cambia con una versión nueva).
  private readonly indice$ = this.http.get<Recurso[]>(`${CARPETA}/indice.json`).pipe(shareReplay(1));

  // Todos, con su visibilidad efectiva. La elección del administrador se pide cada vez (puede
  // cambiarla en cualquier momento); si no se puede consultar, vale la de indice.json.
  todos(): Observable<RecursoVisible[]> {
    const elegidas$ = this.http
      .get<VisibilidadRecurso[]>(`${API_BASE_URL}/api/recursos/visibilidad`)
      .pipe(catchError(() => of<VisibilidadRecurso[]>([])));
    return combineLatest([this.indice$, elegidas$]).pipe(
      map(([lista, elegidas]) => {
        const elegida = new Map(elegidas.map((e) => [e.recurso, e.visible]));
        return lista.map((r) => ({ ...r, visible: elegida.get(r.id) ?? !r.oculto }));
      }),
    );
  }

  // Los publicados (visibles), para la lista de «Recursos»: los mismos para todos, también para el
  // administrador (él ve y cambia la lista completa en «Administración»).
  recursos(): Observable<RecursoVisible[]> {
    return this.todos().pipe(map((lista) => lista.filter((r) => r.visible)));
  }

  // El recurso con ese id, o null si no existe o quien mira no puede verlo: uno oculto solo lo abre el
  // administrador (para revisarlo desde «Administración»).
  recurso(id: string): Observable<RecursoVisible | null> {
    if (!ID_VALIDO.test(id)) {
      return of(null);
    }
    return this.sesion.comprobar().pipe(
      switchMap(() => this.todos()),
      map((lista) => lista.find((r) => r.id === id && (r.visible || this.sesion.esAdministrador())) ?? null),
    );
  }

  contenido(id: string): Observable<string> {
    // En una subcarpeta: si estuviera en /recursos/<id>.html, el servidor de desarrollo (ng serve) lo
    // serviría al pedir la página /recursos/<id> (recargar o escribir la dirección), sin la aplicación.
    return this.http.get(`${CARPETA}/contenido/${id}.html`, { responseType: 'text' });
  }
}
