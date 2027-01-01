import { Routes } from '@angular/router';
import { conSesion } from './core/guards/con-sesion';
import { puedeGestionarFotografo, soloAdministrador } from './core/guards/permisos';
import { primerUsoPendiente } from './core/guards/primer-uso';
import { urlCanonica } from './core/guards/url-canonica';

export const routes: Routes = [
  // Bienvenida del primer uso: fuera del guard primerUsoPendiente, que lleva aquí mientras el
  // administrador no haya entrado nunca.
  {
    path: 'admin/primer-uso',
    loadComponent: () => import('./features/primer-uso/primer-uso').then((m) => m.PrimerUso),
  },
  {
    path: '',
    canActivateChild: [primerUsoPendiente],
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./features/fotografo-list/fotografo-list').then((m) => m.FotografoList),
      },
      // Registro de un usuario fotógrafo: el formulario del fotógrafo con sus datos de acceso. Antes
      // que las rutas de parámetros; "registro" está reservado igual que "admin".
      {
        path: 'registro',
        data: { modo: 'registro' },
        loadComponent: () => import('./features/fotografo-form/fotografo-form').then((m) => m.FotografoForm),
      },
      // "¿Has olvidado tu contraseña?" (panel de "Iniciar sesión"): pedir el enlace por correo y, desde
      // ese enlace, elegir la contraseña nueva. "recuperar-contrasenya" está reservado igual que "admin".
      {
        path: 'recuperar-contrasenya',
        loadComponent: () =>
          import('./features/recuperar-contrasenya/recuperar-contrasenya').then((m) => m.RecuperarContrasenya),
      },
      {
        path: 'recuperar-contrasenya/nueva',
        loadComponent: () => import('./features/nueva-contrasenya/nueva-contrasenya').then((m) => m.NuevaContrasenya),
      },
      // «Recursos»: recursos estáticos sobre fotografía, para cualquiera (ver features/recursos/recursos.ts).
      // Antes que las rutas de parámetros; "recursos" está reservado igual que "admin".
      // data.cabeceraFija: la franja superior queda fija arriba y solo se desplaza el contenido.
      {
        path: 'recursos',
        data: { cabeceraFija: true },
        loadComponent: () => import('./features/recursos/recursos-lista').then((m) => m.RecursosLista),
      },
      {
        path: 'recursos/:recurso',
        data: { cabeceraFija: true },
        loadComponent: () => import('./features/recursos/recurso-detalle').then((m) => m.RecursoDetalle),
      },
      // Páginas del usuario con la sesión iniciada (menú del usuario). Sin sesión, a la portada.
      // "perfil" está reservado igual que "admin".
      {
        path: 'perfil',
        canActivate: [conSesion],
        loadComponent: () => import('./features/perfil/perfil').then((m) => m.Perfil),
      },
      // "Editar cuenta", desde "Mi perfil": usuario, preferencias y contraseña.
      {
        path: 'perfil/cuenta',
        canActivate: [conSesion],
        loadComponent: () => import('./features/cuenta-form/cuenta-form').then((m) => m.CuentaForm),
      },
      // Rutas de administración: antes que las de parámetros. "admin" está reservado en el backend
      // (ningún fotógrafo puede tener esa dirección).
      // «Administración»: modo mantenimiento, recursos visibles y demás opciones del administrador
      // (menú del usuario).
      {
        path: 'admin',
        pathMatch: 'full',
        canActivate: [soloAdministrador],
        loadComponent: () => import('./features/administracion/administracion').then((m) => m.Administracion),
      },
      // Entrada del administrador, sin enlace: la única página que se ve en modo mantenimiento
      // (data.accesoEnMantenimiento; ver app.ts).
      {
        path: 'admin/entrar',
        data: { accesoEnMantenimiento: true },
        loadComponent: () =>
          import('./features/acceso-administrador/acceso-administrador').then((m) => m.AccesoAdministrador),
      },
      {
        path: 'admin/contrasenya',
        canActivate: [soloAdministrador],
        loadComponent: () => import('./features/admin-contrasenya/admin-contrasenya').then((m) => m.AdminContrasenya),
      },
      {
        path: 'admin/fotografos/nuevo',
        canActivate: [soloAdministrador],
        loadComponent: () => import('./features/fotografo-form/fotografo-form').then((m) => m.FotografoForm),
      },
      {
        path: 'admin/fotografos/:fotografo/editar',
        canActivate: [puedeGestionarFotografo],
        loadComponent: () => import('./features/fotografo-form/fotografo-form').then((m) => m.FotografoForm),
      },
      // Mantenimiento de los portfolios por su fotógrafo propietario (no es cosa del administrador).
      // También antes de las rutas de parámetros; "gestion" está reservado igual que "admin".
      {
        path: 'gestion/:fotografo/portfolios/nuevo',
        canActivate: [urlCanonica, puedeGestionarFotografo],
        loadComponent: () => import('./features/portfolio-form/portfolio-form').then((m) => m.PortfolioForm),
      },
      // "Gestionar portfolios" de un fotógrafo (ordenarlos arrastrándolos y ocultarlos), por el propio fotógrafo.
      {
        path: 'gestion/:fotografo/portfolios/ordenar',
        canActivate: [urlCanonica, puedeGestionarFotografo],
        loadComponent: () => import('./features/portfolio-orden/portfolio-orden').then((m) => m.PortfolioOrden),
      },
      {
        path: 'gestion/:fotografo/portfolios/:portfolio/editar',
        canActivate: [urlCanonica, puedeGestionarFotografo],
        loadComponent: () => import('./features/portfolio-form/portfolio-form').then((m) => m.PortfolioForm),
      },
      // Mantenimiento de las colecciones de un portfolio, también por su fotógrafo propietario.
      {
        path: 'gestion/:fotografo/portfolios/:portfolio/colecciones/nuevo',
        canActivate: [urlCanonica, puedeGestionarFotografo],
        loadComponent: () => import('./features/coleccion-form/coleccion-form').then((m) => m.ColeccionForm),
      },
      // "Gestionar colecciones" de un portfolio (ordenarlas arrastrándolas y elegir la de portada),
      // también por su fotógrafo propietario.
      {
        path: 'gestion/:fotografo/portfolios/:portfolio/colecciones/gestionar',
        canActivate: [urlCanonica, puedeGestionarFotografo],
        loadComponent: () => import('./features/coleccion-gestion/coleccion-gestion').then((m) => m.ColeccionGestion),
      },
      {
        path: 'gestion/:fotografo/portfolios/:portfolio/colecciones/:coleccion/editar',
        canActivate: [urlCanonica, puedeGestionarFotografo],
        loadComponent: () => import('./features/coleccion-form/coleccion-form').then((m) => m.ColeccionForm),
      },
      // "Gestionar fotos" de una colección (añadir y eliminar), también por su fotógrafo propietario.
      {
        path: 'gestion/:fotografo/portfolios/:portfolio/colecciones/:coleccion/fotos',
        canActivate: [urlCanonica, puedeGestionarFotografo],
        loadComponent: () => import('./features/coleccion-fotos/coleccion-fotos').then((m) => m.ColeccionFotos),
      },
      // Páginas del catálogo: admiten la vista limpia (?limpia=true; ver core/services/vista-limpia.ts).
      {
        path: ':fotografo',
        canActivate: [urlCanonica],
        data: { admiteVistaLimpia: true },
        pathMatch: 'full',
        loadComponent: () => import('./features/portfolio-list/portfolio-list').then((m) => m.PortfolioList),
      },
      {
        path: ':fotografo/:portfolio',
        canActivate: [urlCanonica],
        data: { admiteVistaLimpia: true },
        pathMatch: 'full',
        loadComponent: () => import('./features/coleccion-list/coleccion-list').then((m) => m.ColeccionList),
      },
      {
        path: ':fotografo/:portfolio/:coleccion',
        canActivate: [urlCanonica],
        data: { admiteVistaLimpia: true },
        loadComponent: () => import('./features/coleccion-detail/coleccion-detail').then((m) => m.ColeccionDetail),
      },
      {
        path: '**',
        redirectTo: '',
      },
    ],
  },
];
