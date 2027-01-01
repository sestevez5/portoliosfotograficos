---
name: recursos-contenido
description: Añade, modifica y elimina recursos (tutoriales, guías, artículos) de la sección «Recursos» de la web del portfolio, y mantiene el registro de las instrucciones generales del usuario sobre ellos. Úsala siempre que el usuario pase un contenido (HTML, Markdown, texto o un fichero) para la sección «Recursos»; pida cambiar, corregir, reordenar, renombrar o eliminar un recurso (texto, figuras, estilos, título, descripción u orden); dé una indicación sobre cómo deben ser los recursos («a partir de ahora…», «en todos los recursos…»), o pregunte cómo se hace cualquiera de estas cosas.
---

# Recursos de la sección «Recursos»

«Recursos» (`/recursos`) es una sección pública de la web con recursos estáticos sobre fotografía. No hay base de datos, ni API, ni mantenimiento desde la aplicación: cada recurso es un fichero del repositorio que se publica con una versión nueva. El usuario irá aportando recursos nuevos y pidiendo cambios en los que ya están.

- Lista (título, descripción y orden; sin fechas, instrucción nº 8; `"oculto": true` es solo su visibilidad inicial: qué recursos ven todos lo elige el administrador en «Administración», instrucción nº 12): `frontend/public/recursos/indice.json`.
- Contenido de cada recurso: `frontend/public/recursos/contenido/<id>.html`, un **fragmento** HTML. Va en la subcarpeta `contenido/` a propósito: en `frontend/public/recursos/<id>.html`, el servidor de desarrollo lo serviría al recargar la página `/recursos/<id>`, sin la aplicación ni sus estilos.
- Imágenes: `frontend/public/recursos/imagenes/<id>-<nombre>.<ext>`.
- Estética común: `frontend/public/recursos/estilos.css`. La carga la página del recurso.
- Páginas: `frontend/src/app/features/recursos/`. `recurso-detalle.ts` inserta el fragmento, ejecuta sus `<script>` y hace que los enlaces `#seccion` bajen a su sección.
- **Registro de instrucciones del usuario**: `.claude/skills/recursos-contenido/instrucciones.md`.

El recurso de referencia, el que marca la estética, es `nitidez-enfoque-profundidad-de-campo.html`. Ante la duda, haz lo que hace él.

## Siempre, antes de nada: el registro de instrucciones

Lee **`instrucciones.md`**, que está junto a esta skill. Ahí están, por orden, todas las indicaciones generales que el usuario ha dado sobre los recursos. Son obligatorias, tanto al añadir como al modificar. Si una petición nueva contradice una instrucción registrada, la nueva manda: actualiza el registro y dilo.

**Cuándo una petición es una instrucción general**: cuando debe valer para todos los recursos, los actuales y los que vengan. Lo indican expresiones como «siempre», «todos», «a partir de ahora» o «en cualquier recurso», y también una regla de estilo o de criterio (justificar, tipografía, cómo nombrar figuras, tono…). Si dudas entre «solo este recurso» y «todos», pregunta en una línea: «¿Solo en este recurso o en todos, también en los futuros?».

**Cómo se registra y se aplica una instrucción general**:
1. Apúntala al final de `instrucciones.md`, numerada y con la fecha de hoy:
   - qué pide el usuario, con sus palabras resumidas;
   - el alcance;
   - cómo se ha aplicado, con ficheros y clases o reglas.
   Si sustituye a otra, marca la anterior «Sustituida por la nº N» en vez de borrarla.
2. Aplícala en el sitio común siempre que se pueda: `estilos.css` para lo visual, y esta skill si cambia el procedimiento. Evita repetirla recurso a recurso.
3. Aplícala a todos los recursos que ya existen y lo necesiten, incluido el contenido de prueba si sigue en la lista.
4. Si afecta a la página de la sección (lista, cabecera, franja superior…), el cambio va en `frontend/src/app/features/recursos/` o en `app.*`. Anótala igualmente.

## Regla principal: misma estética para todo

Todo contenido que llegue, venga como venga (página HTML completa con sus propios estilos, Markdown, texto suelto, Word pegado…), se reescribe para que se vea **igual que el de nitidez**: las piezas comunes de `estilos.css`, los colores de la web y sus dos temas, la tipografía de la web y los párrafos justificados. Nunca se conserva la estética original del autor: ni sus fuentes, ni sus colores, ni sus anchos, ni sus fondos.

El **contenido** sí se respeta: textos, figuras, tablas, interactividad y orden. No reescribas ni resumas el texto. Como mucho corrige erratas evidentes, y avisa de cuáles has corregido.

## Convenciones de los fragmentos

Valen para añadir y para modificar.

### Piezas comunes (`estilos.css`)

Traduce lo que haya en el original a estas piezas. Están documentadas al principio de `estilos.css`; si añades una pieza nueva, documéntala allí.

| Qué | Marcado |
|---|---|
| Sección numerada | `<h2 id="…"><span class="n">1</span>Título</h2>` (sin número, solo `<h2 id="…">`) |
| Subsección | `<h3>` |
| Índice | `<nav class="toc"><b>Contenido</b><ol><li><a href="#id">…</a></li></ol></nav>` |
| Idea clave, definición | `<div class="key"><b>Concepto</b> explicación…</div>` |
| Ampliación opcional | `<details><summary>Para curiosos: …</summary><p>…</p></details>` |
| Figura | `<figure><img src="/recursos/imagenes/…" alt="…" width="…" height="…"><figcaption><b>Figura N.</b> …</figcaption></figure>` |
| Dibujo SVG | `<figure><svg class="scene" …></svg><figcaption>…</figcaption></figure>` |
| Dos figuras juntas | `<figure><div class="pair">…</div><figcaption>…</figcaption></figure>` |
| Cita | `<blockquote>` |
| Tabla | `<table><thead>…</thead><tbody>…</tbody></table>` |
| Nota pequeña | `<p class="note">` (centrada: `class="note note--centrada"`) |
| Separador | `<hr>` |
| Simulación interactiva | `<div class="sim">`, con `.scroll` alrededor del dibujo, `.controls`, `.row`, `.name`, `.scale`, `<button type="button">`, `<output>`, `.status` y `.chip` (`.chip.ok` / `.chip.ko`) |
| Pie del recurso | `<p class="pie">` |

### Estructura del tutorial
- **Siempre empieza con una introducción que justifica el tutorial** (instrucción nº 7): primera sección, tras el índice si lo hay, sin número. Explica por qué merece la pena el tema, qué se gana al entenderlo y para quién es. Ejemplo: «Antes de empezar», en el recurso de nitidez.
- Después, las secciones numeradas dependen de cada tema: no hay una plantilla fija.
- Si un contenido aportado no trae introducción, no la inventes por tu cuenta: avisa y propón una para que el usuario la apruebe.

### Reglas de marcado
- **Párrafos**: siempre en `<p>`. Quedan justificados y con división de palabras automáticamente; no les pongas `style` ni `align`. Las notas (`.note`), los pies de figura y el `.pie` van alineados a la izquierda.
- **Nada de estilos en línea** (`style="…"`) ni de colores fijos. Si el original tiene `style="text-align:center"` en una nota, usa `note--centrada`.
- **Colores**: solo las variables de `estilos.css` (`--text`, `--text2`, `--muted`, `--rule`, `--card`, `--bg`, `--accent`, `--accent-soft`, `--ok`, `--ko`, `--lens`, `--lensfill`, `--diaph`, `--sensor`). Siguen el tema claro u oscuro de la web. El acento es violeta; si el texto lo nombra («la franja violeta»), sigue siendo correcto.
- **Imágenes**: van en `frontend/public/recursos/imagenes/` con el prefijo del `id`, enlazadas con ruta absoluta (`/recursos/imagenes/…`), porque las relativas se resolverían respecto a la dirección de la página. Siempre con `alt`, `width` y `height`.
- **Enlaces internos** (`href="#seccion"`): funcionan solos. El destino necesita un `id`.
- **Enlaces externos**: `target="_blank" rel="noopener noreferrer"`.
- **Botones**: siempre `type="button"`.

### Estilos propios (solo si hacen falta)

Si el recurso tiene algo que no cubren las piezas comunes (normalmente, las clases de los dibujos que genera su script):
- Envuelve el contenido en `<div class="<clase-corta>">` (por ejemplo `nitidez`). Sin estilos propios, el fragmento va sin envoltorio.
- Pon esos estilos en un `<style>` al principio del fragmento.
- Limita **todos** los selectores al contenedor (`.nitidez .lens { … }`). Nunca uses `body`, `html`, `main`, `:root`, `h1`, ni selectores sueltos como `p` o `button`, porque afectarían a toda la web.
- Usa solo las variables de color de `estilos.css`, con `var(--font-body)` o `var(--font-display)` como fuentes.
- No repitas lo que ya da `estilos.css`. Si algo propio parece útil para más recursos, propón pasarlo allí.

### Scripts
- Un único `<script>` al final del fragmento, envuelto en una función que se ejecuta al momento: `(function(){ … })();`.
- Se ejecuta cada vez que se abre el recurso. No debe dejar nada global ni depender de `DOMContentLoaded`, porque el contenido ya está en la página cuando se ejecuta.
- Busca sus elementos por `id` (`fig1`, `sim`… valen dentro del recurso).
- Sin librerías externas ni peticiones a otros sitios.

## A. Añadir un recurso nuevo

1. **Datos**:
   - **`id`**: en minúsculas, sin tildes, sin `ñ` (se escribe `ny`) y con guiones en lugar de espacios, igual que `normalizarNombre()`. Lo normal es partir del nombre del fichero que pasa el usuario o del título. Es la dirección (`/recursos/<id>`) y el nombre del fichero.
   - **`titulo`**: el `<h1>` o el `<title>` del original.
   - **`descripcion`**: el subtítulo o la entradilla del original, en una o dos frases. Si no la hay, propón una y dísela al usuario.
   - Si el `id` ya existe en `indice.json`, pregunta si se trata de sustituirlo; si es así, sigue el apartado B («Sustituir»).
2. **Convertirlo en fragmento**:
   - Quita `<!DOCTYPE>`, `<html>`, `<head>`, `<meta>`, `<title>` y `<body>`/`<main>`. Queda solo el contenido.
   - Quita el **título** (`<h1>`) y el **subtítulo**, porque los pone la página a partir de `indice.json`.
   - Quita el **pie general del documento** si solo repite lo que ya dice la página. Si aporta algo, conviértelo en `<p class="pie">`.
   - Empieza el fichero con un comentario: título del recurso, de dónde sale y qué lleva de particular.
3. **Aplicar las convenciones**: piezas comunes, reglas de marcado, estilos propios si hacen falta, y su script al final.
4. **Imágenes**: cópialas a `frontend/public/recursos/imagenes/` con el prefijo del `id`.
5. **Registrar** la entrada `{ "id", "titulo", "descripcion" }` en `indice.json`, sin fecha (instrucción nº 8). El orden de la lista es el orden en que se muestran, y lo decide el usuario (sigue un orden de lectura, no de publicación): si no dice dónde va, pregúntale en qué posición lo quiere.

## B. Modificar un recurso que ya existe

1. **Identificarlo** en `indice.json` por su título, su `id` o lo que diga el usuario («el de nitidez», «el último»). Si hay más de uno posible, pregunta cuál antes de cambiar nada. Lee el fragmento entero antes de editarlo.
2. **Decidir el alcance**: si es una instrucción general, regístrala y aplícala como se explica arriba. Si es puntual, sigue aquí.
3. **Cambio puntual**:
   - Edita el fragmento con cambios precisos (Edit), sin reescribir lo que no se ha pedido. Conserva el texto del usuario tal cual, salvo el cambio pedido.
   - Mantén las convenciones de los fragmentos.
   - **Metadatos** (título, descripción u orden): en `indice.json`. El título y la descripción también son los que ven los buscadores.
4. **Cambiar el `id`**, es decir, la dirección:
   - Renombra `<id>.html` y las imágenes con ese prefijo, y actualiza sus rutas en el fragmento y la entrada en `indice.json`.
   - Avisa de que la dirección antigua dejará de funcionar para quien la tenga guardada o compartida.
   - En Windows, si el servidor de desarrollo tiene la carpeta abierta, `mv` puede fallar: copia y borra después.
5. **Sustituir** un recurso por una versión nueva que pasa el usuario: procésala entera como en el apartado A, conservando su `id` y su posición en la lista salvo que diga otra cosa.
6. **Eliminar** un recurso: confirma con el usuario. Después borra su `.html`, sus imágenes y su entrada en `indice.json`.

## Comprobar

- En `frontend/`, `npx ng build` sin errores ni avisos.
- `curl` a `http://localhost:4200/recursos/contenido/<id>.html` y a `/recursos/indice.json`: deben devolver el fragmento y el JSON. Si devuelven el `index.html`, hay que reiniciar `npm start`, porque `ng serve` no ve los ficheros nuevos de `public/`. Pídeselo al agente **publicador**.
- Busca restos que no deberían estar: `style=`, `<body`, `<head`, colores fijos (`#…` o `rgb(` fuera de los datos del script), selectores sin el contenedor e imágenes huérfanas o rutas rotas en `/recursos/imagenes/`.
- No puedes ver el resultado en un navegador. Dilo claramente, no lo des por comprobado y pide al usuario que lo revise en `http://localhost:4200/recursos/<id>`, en los dos temas y en pantalla estrecha, indicándole qué mirar.

## Git y publicación

No hagas commits, push ni versiones: eso lo hace siempre el agente **publicador**, y solo cuando el usuario lo pida. Añadir, corregir o eliminar recursos es una versión de tipo **PARCHE**.

## Al terminar

Resume en pocas líneas:
- qué recurso o recursos has añadido o cambiado, con su dirección y los ficheros tocados;
- qué has cambiado respecto al original (estilos sustituidos, título y subtítulo quitados, erratas corregidas…);
- si había una instrucción general: con qué número ha quedado en el registro y a qué recursos se ha aplicado;
- qué debe revisar el usuario en el navegador.
