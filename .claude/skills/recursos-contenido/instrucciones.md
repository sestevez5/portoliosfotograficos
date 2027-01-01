# Instrucciones generales del usuario sobre los recursos

Registro acumulado de las indicaciones que valen para **todos** los recursos de la sección «Recursos», los actuales y los futuros. Lo lee y lo amplía la skill `recursos-contenido`.

- Cada entrada lleva la fecha, lo que pide el usuario, su alcance y cómo se ha aplicado.
- Las entradas no se borran. Si una deja de valer, se marca «Sustituida por la nº N».
- En caso de conflicto entre entradas, manda la más reciente.

---

## 1. Misma estética para todos los recursos (2026-11-14)
- **Pide**: que todo contenido que se aporte se procese para que tenga la misma estética que el tutorial «Nitidez, enfoque, profundidad de campo y círculo de confusión».
- **Alcance**: todos los recursos, actuales y futuros.
- **Aplicación**:
  - Las piezas comunes están en `frontend/public/recursos/estilos.css`, que carga la página del recurso: secciones numeradas, índice, idea clave, «Para curiosos», figuras, tablas, notas, simulaciones y pie.
  - Nunca se conserva la estética original del autor: ni fuentes, ni colores, ni fondos, ni anchos.
  - Cada recurso solo lleva estilos propios para lo que no cubren las piezas comunes, limitados a su contenedor.
  - Referencia: `nitidez-enfoque-profundidad-de-campo.html`.

## 2. Párrafos justificados (2026-11-14)
- **Pide**: que el recurso de nitidez y todos los que vengan tengan los párrafos justificados.
- **Alcance**: todos los recursos.
- **Aplicación**:
  - En `estilos.css`, los `<p>` del contenido van con `text-align: justify` y división de palabras automática (`hyphens: auto`, la página está en español).
  - Las notas (`.note`), los pies de figura y el pie del recurso (`.pie`) quedan alineados a la izquierda.

## 3. La franja superior queda fija en la sección (2026-11-14)
- **Pide**: que al desplazarse no desaparezca la cabecera y el desplazamiento afecte solo al contenido de la sección.
- **Alcance**: las páginas de la sección (lista y cada recurso).
- **Aplicación**:
  - Las rutas de la sección llevan `data: { cabeceraFija: true }` en `app.routes.ts`.
  - `app.ts` y `app.html` añaden la clase `barra-sesion--fija`, que en `app.scss` es `position: sticky`.
  - En `estilos.css`, los `h2` y `h3` tienen `scroll-margin-top: 5rem`, para que el índice no deje el título de la sección debajo de la franja.

## 4. La sección se llama «Recursos» (2026-11-14)
- **Pide**: que lo que se llamaba «Aprender» se llame «Recursos», tanto en la interfaz como en el código.
- **Alcance**: toda la sección.
- **Aplicación**:
  - La dirección es `/recursos` y el contenido está en `frontend/public/recursos/`, con la lista en `indice.json`.
  - El código está en `frontend/src/app/features/recursos/` (`RecursosLista`, `RecursoDetalle`, `RecursosService`).
  - `recursos` es un segmento reservado en el backend.
  - La palabra «aprender» no debe volver a usarse como nombre de la sección.

## 5. Las figuras tienen el mismo ancho que el texto (2026-11-14)
- **Pide**: que los diagramas del recurso de nitidez, que a veces eran más anchos que los párrafos, tengan el mismo ancho que el texto.
- **Alcance**: todos los recursos (la regla está en la estética común).
- **Aplicación**:
  - En `estilos.css`, `figure` y las imágenes sueltas (`> img`) van con `margin: var(--space-4) 0` y `max-width: 100%`. Antes tenían un margen lateral negativo para salirse de la columna.
  - Los pies de figura (`figcaption`) ya no llevan relleno lateral y se alinean con el texto.
  - En pantallas de 600 px o menos, los dibujos anchos siguen desplazándose de lado dentro de ese ancho, sin salirse.
  - Las simulaciones (`.sim`) ya tenían el ancho del texto.

## 6. Columna de contenido más ancha (2026-11-14)
- **Pide**: ampliar un poco el ancho del contenido de los recursos, porque se perdía mucho espacio.
- **Alcance**: la página de cada recurso, es decir, todos los recursos.
- **Aplicación**:
  - En `frontend/src/app/features/recursos/recurso-detalle.scss`, la columna (`$columna`) pasa de 42rem a 50rem.
  - Afecta a la cabecera y al contenido. Las figuras siguen teniendo el mismo ancho que el texto (nº 5).

## 7. Todo tutorial empieza con una introducción que lo justifica (2026-11-21)
- **Pide**: que la estructura de los tutoriales empiece siempre con una introducción que justifique el tutorial; el resto de puntos dependerá de cada tema.
- **Alcance**: todos los tutoriales, los que se redacten y los que se aporten.
- **Aplicación**:
  - La introducción es la primera sección del contenido, tras el índice si lo hay. Va sin número (`<h2 id="…">`, sin `<span class="n">`), y la primera sección numerada es la 1.
  - Debe explicar por qué merece la pena el tema: qué problema resuelve, qué se gana al entenderlo y para quién es.
  - Más allá de la introducción no hay una estructura fija: las secciones se deciden según el tema.
  - Referencia: «Antes de empezar» en `nitidez-enfoque-profundidad-de-campo.html`, que ya cumple la regla.
  - Si un contenido aportado no tiene introducción, no se inventa: se avisa al usuario y se le propone una para que la apruebe.
  - Los dos recursos de prueba (`luz-natural` y `composicion-basica`) no se adaptaron porque eran de prueba; se eliminaron el 2026-11-21.

## 8. Los recursos no muestran fecha (2026-11-21)
- **Pide**: que no aparezca la fecha de cada tutorial. En la misma petición fija el orden de la lista: primero Nitidez, después el modelo RGB y en tercer lugar bases numéricas.
- **Alcance**: todos los recursos, actuales y futuros (la fecha). El orden, solo los tres actuales.
- **Aplicación**:
  - La fecha ya no se muestra ni en la lista (`recursos-lista.html`) ni en la página del recurso (`recurso-detalle.html`). Se han quitado sus estilos (`.recurso__fecha`, `.recurso-detalle__fecha`), el campo `fecha` de la interfaz `Recurso` y la función `fechaLarga()` de `recursos.ts`.
  - `indice.json` ya no lleva `fecha`: cada entrada es `{ id, titulo, descripcion }`.
  - Como la lista ya no va por fecha, al añadir un recurso se pregunta en qué posición va si el usuario no lo dice (skill, apartado A).

## 9. La lista de recursos aprovecha el ancho, con márgenes iguales (2026-12-23)
- **Pide**: que la pantalla principal de «Recursos» no deje tanto espacio a la derecha, aproveche más el ancho y tenga el mismo margen a izquierda y derecha.
- **Alcance**: la página de la lista (`/recursos`).
- **Aplicación**: `recursos-lista.scss`: el componente (`:host`) va centrado (`margin-inline: auto`) con un ancho máximo de 72rem (antes, la entradilla y la lista tenían 46rem y quedaban a la izquierda). El máximo evita líneas de texto demasiado largas en pantallas grandes. La página de cada recurso no cambia.

## 10. Cada recurso de la lista lleva su número (2026-12-23)
- **Pide**: añadir un número a cada recurso.
- **Alcance**: la lista de recursos, también para los que se añadan.
- **Aplicación**: `recursos-lista.html` y `.scss`: el número es su posición en `indice.json` (1, 2, 3…), así que se renumera solo al reordenar o añadir; va en su propia columna (`.recurso__numero`, rejilla de dos columnas), con la letra de los títulos y más tenue, y el título y la descripción quedan alineados en la otra.

## 11. Recursos ocultos (2026-12-23) — Sustituida en parte por la nº 12
- **Pide**: ocultar por ahora todos los recursos salvo el primero (nitidez).
- **Alcance**: la lista y la página de cada recurso; cualquier recurso se puede ocultar o volver a mostrar.
- **Aplicación**: `indice.json` admite `"oculto": true` en una entrada; `recursos.ts` (`RecursosService`) los quita de la lista, así que no salen en `/recursos`, su dirección responde «no encontrado» y no cuentan en la numeración. Su fichero y sus imágenes se conservan. Hoy están ocultos todos salvo `nitidez-enfoque-profundidad-de-campo`. Para volver a mostrar uno, se quita su `"oculto": true`.

## 12. Qué recursos ven todos lo elige el administrador (2026-12-31) — Modificada por la nº 13
- **Pide**: que el administrador pueda elegir, desde la aplicación, qué recursos pueden ver los usuarios.
- **Alcance**: todos los recursos, actuales y futuros. Sustituye a la nº 11 en cómo se ocultan o se muestran: ya no hace falta editar `indice.json` ni publicar una versión.
- **Aplicación**:
  - «Administración» (`/admin`, opción del menú del administrador) tiene un interruptor por recurso. La elección se guarda en la base de datos (tabla `visibilidadRecursos`; `GET /api/recursos/visibilidad` y `PUT /api/admin/recursos/:recurso/visibilidad`).
  - `"oculto": true` en `indice.json` es ahora solo la **visibilidad inicial**: la que tiene el recurso mientras el administrador no elija otra. Un recurso nuevo entra visible salvo que lleve `"oculto": true`; si se quiere revisar antes de mostrarlo, se añade con `"oculto": true` y el administrador lo hace visible cuando quiera.
  - El administrador ve todos los recursos en `/recursos`, con la marca «Oculto» en los que los demás no ven, y puede abrirlos; para los demás, los ocultos no salen en la lista ni cuentan en la numeración, y su dirección responde «Recurso no encontrado». El fichero del fragmento sigue siendo público (lo sirve la web como estático): ocultar no es una protección, solo deja de mostrarlo.
  - Lógica en `frontend/src/app/features/recursos/recursos.ts` (`todos()` y `recursos()`).

## 13. En «Recursos» el administrador ve solo los publicados (2026-12-31)
- **Pide**: que el administrador vea en «Recursos» solo los recursos publicados, como los demás, y todos solo en el mantenimiento de recursos, para habilitarlos y deshabilitarlos.
- **Alcance**: la lista de «Recursos» y «Administración». Modifica la nº 12, en la que el administrador veía también los ocultos en «Recursos», marcados.
- **Aplicación**: `RecursosService.recursos()` devuelve los visibles para todos y `recursos-lista` ya no lleva la marca «Oculto». La lista completa, con su interruptor, solo está en «Administración» (`/admin`), donde «Ver» abre cualquier recurso: `recurso(id)` deja abrir uno oculto solo al administrador, con la marca «Oculto» en su cabecera, para revisarlo antes de publicarlo. Para los demás, su dirección responde «Recurso no encontrado».
