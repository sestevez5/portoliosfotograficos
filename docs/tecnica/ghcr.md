# GitHub Container Registry (ghcr.io)

Qué es ghcr.io, para qué lo usa el proyecto y cómo se trabaja con él desde la web de GitHub, desde Docker y desde la
línea de comandos: de dónde salen las imágenes que descarga el NAS, cómo se fija una versión y cómo se vuelve a una
anterior. Para el autor y los colaboradores que saben usar Docker a nivel básico pero no han trabajado con un registro
de imágenes.

Corresponde a la versión 2.9.0 de la aplicación, a 20 de diciembre de 2026.

Documentos relacionados:

- [Ciclo de vida del desarrollo y del despliegue](ciclo-de-vida-del-desarrollo.md): cuándo se publican las imágenes y
  cómo se despliega una versión nueva en el NAS con el pivote entre dos proyectos.
- [Instalación en un NAS UGREEN](instalacion-nas-ugreen.md): instalar la aplicación desde cero en el NAS.

## Resumen

| Pregunta | Respuesta |
|---|---|
| ¿Qué es ghcr.io? | El registro de imágenes de contenedores de GitHub: un almacén en Internet del que Docker descarga imágenes ya construidas. |
| ¿Qué imágenes tiene el proyecto? | `ghcr.io/sestevez5/portoliosfotograficos-backend` y `ghcr.io/sestevez5/portoliosfotograficos-frontend`. |
| ¿Quién las sube? | Nadie a mano: las construye y las sube GitHub Actions (`.github/workflows/docker-publish.yml`) en cada push a `main`. |
| ¿Con qué etiquetas? | `:latest` y `:<sha>`, el sha completo del commit de `main` (40 caracteres). |
| ¿Hace falta iniciar sesión para descargarlas? | No: los dos paquetes y el repositorio son públicos. |
| ¿Quién las descarga? | El NAS (`docker compose pull`) y, para probarlas, cualquier equipo con Docker. |
| ¿Para qué sirve? | Para que el NAS no necesite el código ni compilar nada. |

## Conceptos previos

### Imagen y contenedor

Una **imagen** es un paquete cerrado con todo lo que necesita un programa para funcionar: el sistema base (aquí,
Alpine Linux), Node.js o nginx, las dependencias y el código ya compilado. Se construye a partir de un `Dockerfile`
(`backend/Dockerfile`, `frontend/Dockerfile`), que es la lista de instrucciones para fabricarla. Una imagen no cambia
nunca: una versión nueva de la aplicación es otra imagen.

Un **contenedor** es una imagen en marcha. De una misma imagen pueden salir varios contenedores, y borrar un contenedor no borra
su imagen. El contenedor se puede parar,
borrar y volver a crear sin perder nada, porque lo que la aplicación guarda (la base de datos y las fotos) no está
dentro: está en las carpetas `contenido/datos` y `contenido/fotos` del NAS, que se montan en el contenedor.

### Registro y repositorio de imágenes

Un **registro** es un servidor que guarda imágenes para que otros equipos las descarguen. Docker Hub
(`docker.io`) es el más conocido; ghcr.io es el de GitHub. Dentro de un registro, cada imagen tiene su
**repositorio de imágenes** (en GitHub se le llama **paquete**): `portoliosfotograficos-backend` es uno y
`portoliosfotograficos-frontend`, otro. Cada repositorio de imágenes guarda todas las versiones que se han subido.

No hay que confundirlo con el repositorio de código de GitHub (`sestevez5/portoliosfotograficos`): son cosas
distintas, aunque GitHub los puede vincular (ver más abajo).

Las operaciones básicas son dos: **push** (subir una imagen al registro, lo hace GitHub Actions) y **pull**
(descargarla, lo hace el NAS).

### La analogía

Una cocina central prepara platos, los envasa y los etiqueta; cada casa se surte del almacén y solo tiene que
calentarlos. Nadie cocina en casa.

![Dockerfile, imagen, registro y contenedor: el Dockerfile es la receta; con build se obtiene la imagen, el plato envasado; con push va al registro ghcr.io, el almacén; con pull llega al NAS como imagen local; con up -d se convierte en un contenedor, el plato servido. Las fotos y la base de datos viven fuera, en las carpetas montadas](imagenes/ghcr/imagen-registro-contenedor.svg)

| Pieza | En la analogía | En el proyecto |
|---|---|---|
| `Dockerfile` | La receta | `backend/Dockerfile` y `frontend/Dockerfile` |
| Imagen | El plato cocinado, envasado y etiquetado | La que construye GitHub Actions |
| Registro | El almacén | ghcr.io |
| Imagen local | El envase en la despensa | La copia descargada en el NAS (`docker images`) |
| Contenedor | El plato servido | `<proyecto>-backend-1` y `<proyecto>-frontend-1` |

### Etiqueta y digest

Una imagen se puede nombrar de dos formas:

- Por **etiqueta** (*tag*), detrás de dos puntos: `…-backend:latest`. La etiqueta es un nombre que alguien pone y
  que **se puede mover**: subir otra imagen con la misma etiqueta hace que apunte a la nueva. Es como el cartel de
  una estantería.
- Por **digest**, detrás de una arroba: `…-backend@sha256:<64 cifras hexadecimales>`. Es una huella calculada a
  partir del contenido de la imagen: no la elige nadie, dos imágenes distintas no pueden tener el mismo digest y no
  se puede mover. Es como el código de lote impreso en el envase.

Una misma imagen puede tener varias etiquetas a la vez. En este proyecto, cada imagen sale con dos: `latest` y el
sha del commit. El sha del commit es una etiqueta más (el workflow la pone así), pero en este proyecto nunca se
reutiliza, así que en la práctica no se mueve. No hay que confundirlo con el digest: el sha del commit identifica el
código del que salió la imagen; el digest, la imagen en sí.

![Anatomía del nombre de una imagen: ghcr.io es el registro, sestevez5 el propietario, portoliosfotograficos-backend el repositorio de imágenes o paquete y latest la etiqueta; también se puede nombrar por la etiqueta sha del commit (df1f043c3a8ffa7da6b3f79a2fc4525fd1d4f215 en la 2.9.0) o por digest, @sha256:<64 cifras hexadecimales>](imagenes/ghcr/anatomia-del-nombre.svg)

El nombre del paquete es `portoliosfotograficos`, sin la «f» de «portfolios»: es su nombre real (el del repositorio
de código) y no hay que «corregirlo» en el Compose, o la imagen no se encontrará.

### `latest` no es «la última» por arte de magia

`latest` es una etiqueta como cualquier otra. Docker la usa cuando no se escribe ninguna (`docker pull
ghcr.io/sestevez5/portoliosfotograficos-backend` es lo mismo que con `:latest`), pero no tiene nada de especial: apunta
a la imagen a la que se le puso por última vez. En este proyecto, el workflow se la pone a la imagen de cada push a
`main`, así que hoy coincide con la última versión publicada. Dos consecuencias:

- Un `docker compose pull` con `:latest` en el Compose trae lo que haya en ese momento: si ha habido un push a `main`
  desde la última vez, cambia la versión. Por eso en el NAS se fija la imagen por su sha (ver «Fijar una versión en
  el Compose»).
- Leer `:latest` en un Compose no dice qué versión está corriendo.

## Qué es ghcr.io

ghcr.io es **GitHub Container Registry**, el registro de imágenes de contenedores de GitHub. Forma parte de **GitHub
Packages**, el servicio de GitHub para publicar paquetes (de npm, Maven, NuGet… y, en este caso, imágenes Docker).
Habla el mismo protocolo que cualquier registro, así que Docker, Docker Compose y la aplicación Docker de UGOS
trabajan con él igual que con Docker Hub; solo cambia el principio del nombre de la imagen (`ghcr.io/…`).

| | Docker Hub | ghcr.io |
|---|---|---|
| Nombre de las imágenes | `docker.io/<cuenta>/<imagen>` (el `docker.io/` se puede omitir) | `ghcr.io/<cuenta>/<imagen>` (siempre completo) |
| Cuenta | Una cuenta de Docker | La cuenta (o la organización) de GitHub |
| Quién puede publicar | Quien tenga la cuenta de Docker | Quien tenga permiso en GitHub, incluido un workflow de GitHub Actions con su `GITHUB_TOKEN`, sin crear credenciales aparte |
| Junto al código | No | Sí: el paquete se puede vincular a su repositorio y se ve en su página |

### Cuenta, paquetes y repositorio

- Los paquetes pertenecen a una **cuenta** de GitHub, la que va detrás de `ghcr.io/`: aquí, `sestevez5`. El workflow
  la toma de `github.repository_owner`.
- Cada imagen es un **paquete** de esa cuenta: hay dos, `portoliosfotograficos-backend` y
  `portoliosfotograficos-frontend`. Se ven en el perfil de la cuenta, pestaña «Packages».
- Un paquete puede estar **vinculado a un repositorio** de código: entonces aparece también en la página del
  repositorio (columna derecha, «Packages») y puede heredar sus permisos. Vincularlo no cambia nada en cómo se
  descarga.

### Visibilidad

Cada paquete es **público** (cualquiera lo descarga, sin iniciar sesión) o **privado** (solo quien tenga permiso,
después de un `docker login`). La visibilidad del paquete es independiente de la del repositorio de código. Hoy los
dos paquetes y el repositorio son públicos: el NAS los descarga sin `docker login`.

Que las imágenes sean públicas no expone ningún dato de la aplicación: dentro solo hay el programa. La base de datos,
las fotos, el `.env` y las contraseñas no entran en la imagen (`backend/.dockerignore` excluye `backend/contenido`).

### Coste y límites

Según la documentación de GitHub, los paquetes públicos de GitHub Packages son gratuitos, tanto el almacenamiento
como las descargas; los privados tienen una cuota gratuita que depende del plan de la cuenta y, por encima de ella,
se pagan. Las cifras concretas cambian con el tiempo y no se han comprobado para este documento: si algún día se
pasan los paquetes a privados, conviene consultarlas en la configuración de facturación de la cuenta de GitHub.

## Para qué lo usa este proyecto

Para que **el NAS no necesite el código fuente ni construir nada**: solo descarga dos imágenes ya hechas y las pone
en marcha. En el NAS solo están el fichero Compose del proyecto, su configuración (variables o `.env`) y la carpeta
`contenido/`.

Construir en el NAS sería posible, pero tiene inconvenientes:

- Hace falta el repositorio completo en el NAS y mantenerlo al día con git.
- Construir lleva tiempo y recursos: el frontend ejecuta `npm ci` y el build de Angular; el backend, `npm ci` dos
  veces (para compilar TypeScript y para las dependencias de producción).
- `better-sqlite3` es un módulo nativo: si no hay binario precompilado para la plataforma hay que compilarlo con
  `python3`, `make` y `g++` (el `backend/Dockerfile` los instala en su etapa `deps` por eso).
- Cada instalación construiría su propia imagen: dos NAS con «la misma versión» podrían tener imágenes distintas. Con
  el registro, todos descargan exactamente la misma, la que se ha probado.

En el equipo de desarrollo es al revés: `docker-compose.override.yml` añade `build:` a los dos servicios, y Docker
Compose lo aplica solo cuando está junto a `docker-compose.yml`, así que en local las imágenes se construyen desde el
código. Ese fichero no se copia nunca al NAS. Para probar en local exactamente las imágenes de ghcr.io, se ignora con
`docker compose -f docker-compose.yml …` (ver «Probar las imágenes publicadas» en `CONTRIBUTING.md`).

## Cómo llegan las imágenes a ghcr.io

Las publica el workflow `.github/workflows/docker-publish.yml` («Publicar imágenes Docker»), que se ejecuta con cada
push a la rama `main` y solo entonces (ni con los push a `develop` ni con los tags `vX.Y.Z`, ni se puede lanzar a
mano). Como `main` solo recibe versiones, en la práctica se ejecuta al publicar una versión.

![El recorrido de una imagen: 1, push a main en el repositorio; 2, GitHub Actions descarga el código, inicia sesión en ghcr.io con GITHUB_TOKEN y construye y sube el backend y el frontend; 3, en ghcr.io cada imagen queda con su etiqueta sha y la nueva recibe latest, que deja la anterior; 4, en el NAS, docker compose pull descarga la imagen indicada en el Compose y docker compose up -d crea los contenedores](imagenes/ghcr/recorrido-de-las-imagenes.svg)

Paso a paso, en una máquina virtual de GitHub (`ubuntu-latest`):

1. **Descarga el código** del commit que se ha subido (`actions/checkout`).
2. **Inicia sesión en ghcr.io** (`docker/login-action`) con el usuario que hizo el push (`github.actor`) y, como
   contraseña, el `GITHUB_TOKEN`: una credencial temporal que GitHub crea para cada ejecución y que caduca al
   terminar. No hay que crear ni guardar ningún token. El workflow declara los permisos que necesita ese token:
   `contents: read` (leer el código) y `packages: write` (subir paquetes).
3. **Prepara Docker Buildx** (`docker/setup-buildx-action`), el constructor de imágenes de Docker.
4. **Construye el backend y lo sube** (`docker/build-push-action`, carpeta `./backend`) con dos etiquetas: `latest` y
   el sha del commit.
5. **Construye el frontend y lo sube**, igual, con la carpeta `./frontend`.

| Detalle | Valor en el workflow |
|---|---|
| Disparador | `push` a `main` |
| Máquina | `ubuntu-latest` |
| Permisos del token | `contents: read`, `packages: write` |
| Credencial | `secrets.GITHUB_TOKEN` (automática, no hay que configurarla) |
| Nombres | `ghcr.io/${{ github.repository_owner }}/portoliosfotograficos-backend` y `…-frontend` |
| Etiquetas | `:latest` y `:${{ github.sha }}` (sha completo del commit) |
| Plataformas | No se indican: se construye solo para la de la máquina, `linux/amd64` |
| Caché | `type=gha` (la caché de GitHub Actions), una por imagen (`scope=backend`, `scope=frontend`), `mode=max` |

La **caché** guarda las capas ya construidas (por ejemplo, las dependencias de npm) en el almacenamiento de GitHub
Actions, no en ghcr.io: si `package-lock.json` no ha cambiado, la siguiente ejecución las reutiliza y tarda menos. Hoy
el workflow completo tarda unos 2 minutos.

Además de la imagen, Buildx añade a cada una una **atestación de procedencia** (un pequeño documento que dice cómo se
construyó). Por eso, al inspeccionar una imagen, aparece junto a `linux/amd64` una entrada `unknown/unknown`: no es
otra plataforma y no hay que hacer nada con ella.

### Comprobar que ha ido bien

- En la web: pestaña **Actions** del repositorio de código, flujo «Publicar imágenes Docker». Cada ejecución lleva el
  mensaje del commit («Release 2.9.0»); verde es que las dos imágenes se han subido.
- Desde la línea de comandos, en el repositorio:

```
gh run list --workflow docker-publish.yml --limit 3
gh run view <id-de-la-ejecución> --log-failed
```

El primero lista las últimas ejecuciones con su estado (`completed success`); el segundo muestra el registro de los
pasos que fallaron.

Si el workflow falla, no se sube nada: ni `latest` ni la etiqueta sha cambian, y el NAS sigue descargando lo de
antes.

## Cómo se interactúa con él

### Desde la web de GitHub

**Dónde están.** En el perfil de la cuenta (`https://github.com/sestevez5`), pestaña **Packages**, o en la página
del repositorio de código, columna derecha, apartado **Packages** (si están vinculados). La página de cada paquete
es:

- `https://github.com/users/sestevez5/packages/container/package/portoliosfotograficos-backend`
- `https://github.com/users/sestevez5/packages/container/package/portoliosfotograficos-frontend`

**Qué se ve.** El comando para descargarlo (`docker pull …`), la visibilidad, las descargas y, en **Recent tagged
image versions** y en **View and manage all versions**, las versiones con sus etiquetas: la más reciente con `latest`
y su sha, y cada una de las anteriores con su sha. Hay etiquetas sha que no corresponden a ninguna versión `vX.Y.Z`:
son de push a `main` que no fueron la publicación de una versión. También pueden aparecer versiones sin etiqueta: son
piezas internas de una imagen etiquetada (la de cada plataforma o la atestación). No se borran.

**Cambiar la visibilidad.** En la página del paquete, **Package settings** (abajo a la derecha) → **Danger Zone** →
**Change visibility**, elegir pública o privada y escribir el nombre del paquete para confirmar. Se hace en cada
paquete por separado. Según la documentación de GitHub, un paquete que se ha hecho público no se puede volver a hacer
privado; si alguna vez se necesitara, habría que publicarlo con otro nombre.

**Vincularlo al repositorio.** En **Package settings**, apartado de acceso o de repositorio vinculado («Connect
repository» o «Manage Actions access», según la versión de la interfaz), se elige `portoliosfotograficos`. Otra forma
es poner en el `Dockerfile` la etiqueta `org.opencontainers.image.source` con la dirección del repositorio, que GitHub
usa para vincularlo solo; los `Dockerfile` de este proyecto no la llevan. Con un paquete creado desde un workflow
con `GITHUB_TOKEN`, el repositorio del workflow suele quedar con acceso al paquete. No se ha podido comprobar si los
dos paquetes de este proyecto están vinculados (ver «Desde la línea de comandos de GitHub»).

### Desde Docker (en el PC o en el NAS)

En el NAS, por SSH y con `sudo` delante de cada comando. Con Docker Compose, en la carpeta del proyecto.

| Para qué | Comando |
|---|---|
| Descargar una imagen | `docker pull ghcr.io/sestevez5/portoliosfotograficos-backend:<etiqueta>` |
| Descargar las del proyecto | `docker compose pull` |
| Ver las imágenes descargadas | `docker images` (o `docker images ghcr.io/sestevez5/*`) |
| Ver las imágenes que usan los contenedores del proyecto | `docker compose images` |
| Ver el digest de una imagen descargada | `docker image inspect --format '{{json .RepoDigests}}' ghcr.io/sestevez5/portoliosfotograficos-backend:<etiqueta>` |
| Ver con qué nombre se creó un contenedor | `docker inspect -f '{{.Config.Image}}' <proyecto>-backend-1` |
| Ver plataformas y digest en el registro, sin descargar | `docker buildx imagetools inspect ghcr.io/sestevez5/portoliosfotograficos-backend:latest` |

**Qué versión está corriendo.** `docker inspect -f '{{.Config.Image}}'` muestra el nombre con el que se creó el
contenedor: si es `…:<sha>`, ese sha es el del commit «Release X.Y.Z» de su versión; si es `…:latest`, no dice nada.
Lo seguro es preguntarle a la aplicación: en la web, botón «?» → «Acerca de»; o en JSON:

```
curl -s http://<ip-del-nas>:<puerto>/api/acerca-de
```

Para saber a qué versión corresponde un sha, en el repositorio: `git describe --tags <sha>` (da `vX.Y.Z` si es el
commit de una versión) o `git tag --points-at <sha>`.

### Autenticación (solo si alguna vez fueran privadas)

Hoy no hace falta: las imágenes son públicas. Si se pasaran a privadas, cada equipo que las descargue tendría que
iniciar sesión una vez:

1. En GitHub, **Settings → Developer settings → Personal access tokens → Tokens (classic)**, crear un token clásico
   con el permiso `read:packages` (solo ese; para subir haría falta `write:packages`, pero las sube el workflow). Según
   la documentación de GitHub, el registro de contenedores no admite los tokens de grano fino (*fine-grained*). Se copia al crearlo: después GitHub
   no lo vuelve a mostrar.
2. En el equipo: `docker login ghcr.io -u <usuario-de-github>` y, cuando pida la contraseña, pegar el token (no la
   contraseña de GitHub).
3. Para cerrar la sesión: `docker logout ghcr.io`.

**Dónde guarda Docker la credencial.** En Linux (el NAS), en `~/.docker/config.json` del usuario que ejecuta el
comando; con `sudo`, en el de `root` (`/root/.docker/config.json`). Se guarda solo codificada, no cifrada (Docker lo
avisa al iniciar sesión): quien pueda leer ese fichero puede usar el token, así que conviene que tenga solo
`read:packages` y una caducidad. En Windows, Docker Desktop la guarda en el administrador de credenciales del
sistema.

**En la aplicación Docker de UGOS Pro**, el equivalente es añadir un registro: en **Imagen** o en **Configuración**
(según la versión), el registro `ghcr.io` con el usuario de GitHub como usuario y el token como contraseña (ver
«Acceso a las imágenes» en la [guía del NAS](instalacion-nas-ugreen.md)).

### Desde la línea de comandos de GitHub (`gh`)

`gh` puede consultar los paquetes a través de la API de GitHub, pero **su token necesita un permiso que no tiene por
defecto**: `read:packages`. Sin él, responde `HTTP 403` con «You need at least read:packages scope»
(ha pasado de verdad). Se comprueba y se añade así:

```
gh auth status
gh auth refresh -h github.com -s read:packages
```

`gh auth status` muestra los permisos actuales en «Token scopes»; `gh auth refresh` abre el navegador para
autorizar el permiso nuevo y conserva los que ya tenía.

Con el permiso, para listar los paquetes de la cuenta y las versiones de uno con sus etiquetas:

```
gh api "users/sestevez5/packages?package_type=container" --jq '.[].name'
gh api --paginate users/sestevez5/packages/container/portoliosfotograficos-backend/versions --jq '.[] | [.created_at, (.metadata.container.tags | join(" "))] | @tsv'
gh api users/sestevez5/packages/container/portoliosfotograficos-backend --jq '{visibility, repositorio: .repository.full_name}'
```

El último dice la visibilidad y, si lo está, el repositorio vinculado. En Git Bash, la ruta de `gh api` se escribe
sin `/` al principio: con ella, Git Bash la confunde con una ruta de Windows (`C:/Program Files/Git/users/…`).

Las etiquetas de un paquete público también se pueden listar sin `gh` ni `docker login`, con la API del propio
registro (primero se pide un token anónimo y después la lista):

```
TOKEN=$(curl -s "https://ghcr.io/token?scope=repository:sestevez5/portoliosfotograficos-backend:pull" | sed 's/.*"token":"\([^"]*\)".*/\1/')
curl -s -H "Authorization: Bearer $TOKEN" https://ghcr.io/v2/sestevez5/portoliosfotograficos-backend/tags/list
```

### Fijar una versión en el Compose

En el NAS, cada proyecto debe tener las dos imágenes fijadas por el sha del commit de su versión, no por `latest`:

```
image: ghcr.io/sestevez5/portoliosfotograficos-backend:<sha-completo>
image: ghcr.io/sestevez5/portoliosfotograficos-frontend:<sha-completo>
```

Las dos con el mismo sha. Por qué:

- Un `docker compose pull` (o «Actualizar imagen» en UGOS) hecho por descuido no cambia la versión.
- Se sabe qué versión tiene cada proyecto con solo leer su Compose.
- Volver atrás es cambiar una línea.

El sha de una versión se obtiene en el repositorio de código:

```
git rev-parse vX.Y.Z^{commit}
```

Por ejemplo, `git rev-parse v2.7.0^{commit}` da `3dfc65ba3518e100bd7fadb49a8fe0119ba21ee5`, la etiqueta con la que
estaba fijado en el NAS el proyecto de la 2.7.0. El `^{commit}` hace falta porque los tags `vX.Y.Z` son anotados: sin
él, `git rev-parse` da el sha del propio tag, que no es una etiqueta de ghcr.io. El sha también se ve en GitHub, en la
página de la release o del tag.

Fijar por digest (`…@sha256:…`) también es posible y es aún más estricto, pero el sha del commit es más fácil de
obtener y de relacionar con una versión, y en este proyecto no se reutiliza.

### Volver a una versión anterior

Todas las imágenes publicadas siguen en ghcr.io con su etiqueta sha, así que cualquier versión anterior se puede
volver a poner en marcha:

1. Obtener el sha de la versión: `git rev-parse vX.Y.Z^{commit}`.
2. Poner ese sha en las dos líneas `image:` del Compose del proyecto.
3. `docker compose pull` y `docker compose up -d` en su carpeta (en UGOS, «Implementar» o «Reconstruir», no
   «Iniciar»).

**Cuidado con la base de datos.** Si la versión más nueva migró el esquema de la base de datos, la anterior no puede
abrirla (el backend no arranca, para no perder datos). Por eso, en el NAS, volver atrás no se hace cambiando la
imagen del proyecto publicado, sino arrancando el proyecto anterior, que conserva sus datos (ver «Volver atrás» en el
[ciclo de vida](ciclo-de-vida-del-desarrollo.md)). Cambiar la imagen como aquí sirve para un proyecto de pruebas o
cuando las dos versiones tienen la misma versión de la base de datos («Acerca de» la muestra).

### Limpieza

Hay dos limpiezas muy distintas:

**En el NAS (o en el PC): borrar imágenes descargadas.** Cada versión descargada ocupa espacio en el disco del NAS.
Es seguro borrar las que no usa ningún contenedor: si hacen falta otra vez, se vuelven a descargar.

```
docker image prune
docker image prune -a
```

El primero borra solo las imágenes «colgantes» (`<none>`), las que se quedan sin nombre cuando un `pull` trae una
`latest` nueva. El segundo borra además todas las que no usa ningún contenedor, **ni siquiera uno parado**. Los
contenedores del proyecto en reserva, aunque estén parados, siguen usando su imagen y no se borra; pero si se
eliminaran sus contenedores (`docker compose down`), su imagen sí. No pasa nada: se vuelve a descargar de ghcr.io con
su sha. En la aplicación Docker de UGOS, la pestaña **Imagen** permite borrar las que no se usan.

**En GitHub: borrar versiones de un paquete.** Se puede (en la página del paquete, **View and manage all versions**,
o con `gh api -X DELETE`), pero **no se hace nunca con las imágenes de versiones publicadas**: son la vuelta atrás.
Una vez borrada, la etiqueta sha deja de existir y no se puede recuperar la misma imagen (construirla otra vez daría,
normalmente, otra imagen, con otro digest). Tampoco se borran las versiones sin etiqueta, que forman parte de las que sí la tienen.
Los paquetes públicos no tienen coste de almacenamiento, así que no hay motivo para borrarlas.

## Problemas frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| `denied` o `unauthorized` al hacer `pull` | El paquete es privado y no se ha iniciado sesión, o el token no tiene `read:packages` o ha caducado. También sale si el nombre está mal escrito (por ejemplo, «portfolios» con f). | Comprobar el nombre. Si es privado: `docker login ghcr.io` con un token clásico con `read:packages`, o añadir el registro en la aplicación Docker de UGOS. |
| `manifest unknown` | La etiqueta no existe: un sha mal copiado o recortado (hacen falta los 40 caracteres), el sha del tag en lugar del del commit (falta `^{commit}`), o una versión cuyo workflow falló. | `git rev-parse vX.Y.Z^{commit}` y copiarlo entero; comprobar que el workflow de esa versión terminó bien (`gh run list --workflow docker-publish.yml`). |
| `no matching manifest for linux/arm64/v8 in the manifest list entries` | El equipo es ARM y las imágenes solo se construyen para `linux/amd64` (el workflow no indica `platforms`). | No tiene solución desde el equipo: habría que construir también para `linux/arm64` en el workflow. El NAS del proyecto ejecuta estas imágenes, así que es `amd64`, como los modelos UGREEN con procesador Intel. |
| `docker compose pull` dice que la imagen está al día y no cambia nada | Lo que hay en el registro con esa etiqueta es lo que ya está descargado: con `:latest`, no ha habido push a `main` desde el último `pull`; con `:<sha>`, esa imagen nunca cambia. | Nada, si es lo esperado. Para cambiar de versión, cambiar el sha del Compose. |
| Después del `pull`, la aplicación sigue con la versión anterior | `pull` solo descarga la imagen; los contenedores existentes siguen con la que tenían. «Iniciar» en UGOS (o `docker compose start`) tampoco los cambia. | `docker compose up -d` (recrea los contenedores cuya imagen ha cambiado), o «Implementar» / «Reconstruir» en UGOS. Comprobarlo en `/api/acerca-de`. |
| `gh api` responde `HTTP 403` «You need at least read:packages scope» | El token de `gh` no tiene ese permiso. | `gh auth refresh -h github.com -s read:packages`. |
| `gh api` responde «invalid API endpoint: "C:/Program Files/Git/…"» | En Git Bash, la ruta empezaba por `/`. | Escribirla sin la barra inicial: `gh api users/sestevez5/…`. |

## Glosario

| Término | Qué es |
|---|---|
| Atestación | Documento que Buildx añade a cada imagen con la forma en que se construyó. Aparece como plataforma `unknown/unknown`. |
| Buildx | El constructor de imágenes de Docker que usa el workflow. |
| Contenedor | Una imagen en marcha. Se puede parar, borrar y recrear; los datos viven fuera, en carpetas montadas. |
| Digest | Huella `sha256:…` calculada a partir del contenido de una imagen. Identifica la imagen exacta y no se puede mover. |
| `Dockerfile` | Instrucciones para construir una imagen. |
| Etiqueta (*tag*) | Nombre que se pone a una imagen detrás de `:`. Se puede mover a otra imagen. No confundir con los tags `vX.Y.Z` de git. |
| ghcr.io | GitHub Container Registry, el registro de imágenes de GitHub, parte de GitHub Packages. |
| `GITHUB_TOKEN` | Credencial temporal que GitHub crea para cada ejecución de un workflow, con los permisos que este declara. |
| Imagen | Paquete cerrado con todo lo necesario para ejecutar un programa. No cambia nunca. |
| `latest` | Etiqueta que este proyecto pone a la imagen de cada push a `main`. Se mueve. |
| Paquete | En GitHub, cada repositorio de imágenes: `portoliosfotograficos-backend` y `portoliosfotograficos-frontend`. |
| Pull | Descargar una imagen del registro. |
| Push | Subir una imagen al registro (y, en git, subir commits a GitHub: en este proyecto, el push de git a `main` provoca el push de las imágenes). |
| Registro | Servidor que guarda imágenes para que otros equipos las descarguen (ghcr.io, Docker Hub). |
| Sha del commit | Identificador de 40 caracteres de un commit de git. Este proyecto lo usa como etiqueta de cada imagen. |
| Workflow | Proceso automático de GitHub Actions definido en `.github/workflows/`; aquí, `docker-publish.yml`. |
