import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { SesionService } from '../services/sesion';

// Permisos de las páginas de mantenimiento. Si alguien llega a ellas sin permiso (p. ej.
// escribiendo la dirección), vuelve a la portada. El backend comprueba los mismos permisos en cada
// operación: esto solo evita mostrar un formulario que no podría guardar.

// /gestion/:fotografo/… y /admin/fotografos/:fotografo/editar: el propio fotógrafo o el administrador.
export const puedeGestionarFotografo: CanActivateFn = (ruta) => {
  const router = inject(Router);
  const sesion = inject(SesionService);
  return sesion
    .comprobar()
    .pipe(map(() => (sesion.puedeGestionar(ruta.paramMap.get('fotografo')) ? true : router.createUrlTree(['/']))));
};

// /admin, /admin/fotografos/nuevo y /admin/contrasenya: solo el administrador. Sin sesión, a la
// entrada del administrador (/admin/entrar), que vuelve después a la página pedida: así también se
// puede entrar con el modo mantenimiento activado, cuando la portada solo muestra el aviso. Con la
// sesión de otro usuario, a la portada.
export const soloAdministrador: CanActivateFn = (_ruta, estado) => {
  const router = inject(Router);
  const sesion = inject(SesionService);
  return sesion.comprobar().pipe(
    map((usuario) => {
      if (sesion.esAdministrador()) return true;
      return usuario ? router.createUrlTree(['/']) : router.createUrlTree(['/admin/entrar'], { queryParams: { volver: estado.url } });
    }),
  );
};
