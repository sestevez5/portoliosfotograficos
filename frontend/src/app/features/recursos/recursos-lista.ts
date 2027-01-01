import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of, tap } from 'rxjs';
import { SeoService } from '../../core/services/seo';
import { RecursosService, RecursoVisible } from './recursos';

// «Recursos» (/recursos): la lista de los recursos publicados (ver recursos.ts), la misma para todos.
@Component({
  imports: [RouterLink],
  selector: 'app-recursos-lista',
  styleUrl: './recursos-lista.scss',
  templateUrl: './recursos-lista.html',
})
export class RecursosLista {
  private readonly seo = inject(SeoService);

  // undefined = cargando, null = no se ha podido cargar.
  protected readonly recursos = toSignal<RecursoVisible[] | null>(
    inject(RecursosService)
      .recursos()
      .pipe(
        tap(() => this.seo.recursos()),
        catchError(() => of(null)),
      ),
  );
}
