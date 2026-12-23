# Ciclo de vida del desarrollo y del despliegue

Cómo se trabaja en el proyecto desde que se empieza un cambio hasta que está publicado en el NAS: qué piezas tiene
el código, cómo se usan las ramas de git, cómo se publica una versión, cómo se construyen las imágenes Docker y cómo
se pone en servicio una versión nueva en el NAS sin tocar nunca la que está publicada. Para quien desarrolla y
despliega la aplicación: el autor y los colaboradores.

Corresponde a la versión 2.9.0 de la aplicación, a 20 de diciembre de 2026.

Este documento no repite lo que ya está explicado en otros sitios; remite a ellos:

- `CLAUDE.md`: arquitectura completa, modelo de datos, API, reglas de negocio y criterios de versionado.
- `CONTRIBUTING.md`: preparar el entorno, cargar datos de prueba, preproducción con Docker y convenciones del código.
- [Instalación en un NAS UGREEN](instalacion-nas-ugreen.md): instalar un proyecto desde cero en el NAS, copias de
  seguridad y problemas frecuentes.
- `CHANGELOG.md`: qué trae cada versión y sus «Notas de despliegue».

## Resumen

| Fase | Dónde | Qué se hace |
|---|---|---|
| Desarrollo | Rama `feature/<tema>` o `fix/<tema>`, creada desde `develop` | El cambio, con sus tests y la documentación. |
| Integración | `develop` | Se fusiona la rama de trabajo con `--no-ff`, después de pasar las comprobaciones. |
| Publicación | `main` + tag `vX.Y.Z` | Se fusiona `develop` en `main`, se etiqueta y se sube. GitHub construye las imágenes. |
| Despliegue | NAS, proyecto en reserva | Se copian a la reserva los datos del publicado, se instala ahí la versión nueva y se prueba en la red local. |
| Corte | Cloudflare | El dominio público pasa a apuntar a la reserva. El anterior queda parado, nunca borrado. |

## El código

El repositorio es un monorepo con dos paquetes npm independientes, cada uno con sus dependencias, sus tests y su
`Dockerfile`. Comparten una única versión (la de `backend/package.json` y `frontend/package.json`, que se cambian
juntas).

| Paquete | Tecnología | Qué hace |
|---|---|---|
| `backend/` | Node.js 22, Express y TypeScript (ESM); SQLite con `better-sqlite3`; `sharp` para las imágenes | La API (`/api/…`): catálogo de fotógrafos, portfolios, colecciones y fotos, sesiones, permisos y reglas de negocio. Sirve las fotos (`/photos/…`), que guarda en AVIF, y sus miniaturas. Genera `robots.txt`, `sitemap.xml` y el `<head>` de cada página para los buscadores y las vistas previas al compartir (`/pagina<ruta>`). |
| `frontend/` | Angular con componentes standalone, sin librería de componentes | La web. En producción la sirve nginx, que hace además de proxy inverso hacia el backend, de forma que el navegador solo ve un origen. |

### Dónde viven los datos

Todo el contenido de una instalación está en una carpeta `contenido/` con dos carpetas hermanas: `datos/` (la base
de datos `BD/portfolio.db`, los logos, las miniaturas y las fotos de perfil) y `fotos/` (las fotos de las
colecciones, `<fotógrafo>/<portfolio>/<colección>/<fichero>.avif`). En desarrollo es `backend/contenido/`; en el NAS,
`<carpeta del proyecto>/contenido/`, montada en el contenedor del backend.

`backend/contenido/` **no se versiona** (está en `.gitignore`) ni entra en las imágenes Docker. Un clon nuevo arranca
con la base de datos vacía, que se crea sola. Los datos de verdad solo existen en cada instalación: por eso nunca se
suben fotos, bases de datos ni ficheros `.env` a git.

### Cómo se comunican

En producción (Docker) el navegador habla solo con nginx, en el contenedor `frontend`. nginx sirve los ficheros de
Angular y reenvía al backend todo lo demás: `/api/`, `/photos/`, `/robots.txt`, `/sitemap.xml` y cualquier ruta que
no sea un fichero (una página de la web), que pide al backend como `/pagina<ruta>`. El backend responde con el
`index.html` con el `<head>` de esa página ya relleno y, si no responde, nginx sirve el `index.html` tal cual. El
backend no publica ningún puerto: solo es accesible desde el `frontend`, por la red interna de Docker Compose.

![Arquitectura en producción: el navegador habla con nginx (contenedor frontend), que sirve los ficheros de Angular y reenvía /api, /photos, robots.txt, sitemap.xml y las páginas (/pagina<ruta>) al backend, que usa las carpetas contenido/datos y contenido/fotos](imagenes/ciclo-de-vida-del-desarrollo/arquitectura.svg)

En desarrollo no hay nginx: la web y la API van en dos procesos y en dos puertos.

| Paquete | Comando (en su carpeta) | Dirección |
|---|---|---|
| `backend/` | `npm run dev` (recarga al guardar; carga `backend/.env` si existe) | `http://localhost:3000` |
| `frontend/` | `npm start` (`ng serve`, recarga al guardar) | `http://localhost:4200` |

La web de desarrollo llama directamente a la API en `http://localhost:3000` (`API_BASE_URL` en
`frontend/src/app/core/config/api.config.ts`); en el build de producción esa constante es `''` (ruta relativa, a
través de nginx). En desarrollo el `<head>` de cada página lo pone solo la web (no pasa por `/pagina`). La puesta en
marcha completa, con los requisitos y los datos de prueba, está en `CONTRIBUTING.md`.

## Ramas y procedimiento de trabajo con git

### Ramas

| Rama | Para qué | Quién escribe en ella |
|---|---|---|
| `main` | Solo versiones publicadas. Cada push a `main` construye y publica las imágenes Docker. | Nadie directamente: solo recibe la fusión de `develop` al publicar. |
| `develop` | Integración: lo que irá en la próxima versión. | Las fusiones de las ramas de trabajo (y cambios muy pequeños). |
| `feature/<tema>` | Una funcionalidad o cambio (`feature/recursos`). | Quien hace el cambio. |
| `fix/<tema>` | Una corrección (`fix/orden-de-fotos`). | Quien hace la corrección. |

El flujo es siempre el mismo: rama de trabajo → `develop` → (al publicar) `main` + tag. Una rama de trabajo
**nunca** se fusiona directamente en `main`, aunque el cambio sea urgente: una corrección urgente es una rama
`fix/<tema>` que pasa por `develop` y sale en una versión de parche.

Se puede trabajar directamente en `develop` para cambios muy pequeños (una errata en un documento), pero lo
recomendado es la rama de trabajo: deja el cambio agrupado, se puede revisar entero y se puede abandonar sin
ensuciar `develop`.

![Ramas: una rama feature sale de develop y vuelve a develop con una fusión --no-ff; el commit «Versión X.Y.Z» se fusiona en main con --no-ff y se etiqueta vX.Y.Z; después develop se pone al día con main con --ff-only](imagenes/ciclo-de-vida-del-desarrollo/ramas-git.svg)

### Empezar un cambio

```
git checkout develop
git pull
git checkout -b feature/<tema>
```

Commits pequeños, con mensajes en español, en presente y describiendo el cambio («Añade el formulario de
colecciones», «Corrige el orden de las fotos»). Si el cambio es visible para el usuario, se añade una línea en la
sección «[Sin publicar]» de `CHANGELOG.md`. Si cambia lo que describe la documentación (`docs/`, `CLAUDE.md`,
`CONTRIBUTING.md`), se actualiza en la misma rama y se regenera el HTML con `node docs/generar-html.mjs`.

### Comprobaciones antes de fusionar en develop

Todas deben pasar:

| Paquete | Comandos |
|---|---|
| `backend/` | `npm run typecheck` y `npm test` |
| `frontend/` | `npx ng test --watch=false` y `npm run build` |

Los tests del backend usan una carpeta de datos temporal y nunca tocan la base de datos de desarrollo.

### Fusionar en develop

La fusión se hace con `--no-ff`, para que quede un commit de fusión que agrupa el cambio aunque se pudiera avanzar
sin él:

```
git checkout develop
git pull
git merge --no-ff feature/<tema> -m "Fusiona feature/<tema> en develop"
git push origin develop
```

Un colaborador puede, en lugar de fusionar él mismo, subir su rama (`git push -u origin feature/<tema>`) y abrir un
pull request **contra** `develop` (ver `CONTRIBUTING.md`).

### Borrar las ramas de trabajo

Una vez fusionada, la rama de trabajo se borra en local y en GitHub, comprobando antes que está incluida en `develop`:

```
git fetch origin
git merge-base --is-ancestor feature/<tema> develop && echo "incluida en develop"
git branch -d feature/<tema>
git push origin --delete feature/<tema>
```

Si `git merge-base --is-ancestor` no escribe «incluida en develop», la rama tiene commits que no están en `develop`:
no se borra. `git branch -d` (con `-d` minúscula) también se niega a borrar una rama sin fusionar; no se usa `-D`.

### Publicar una versión

La versión sigue el versionado semántico `MAYOR.MENOR.PARCHE`, una sola para todo el monorepo, con los criterios de
`CLAUDE.md` (sección «Versionado»): **MAYOR** si algo deja de funcionar en una instalación existente sin actuar
(datos que hay que migrar a mano, rutas de la API que desaparecen, una variable obligatoria nueva); **MENOR** para
funcionalidad nueva compatible (las migraciones automáticas del esquema no la convierten en mayor); **PARCHE** para
correcciones sin funcionalidad nueva.

Antes de empezar: estar en `develop`, sin cambios pendientes, al día con `origin` y con `main` contenida en `develop`
(`git merge-base --is-ancestor main develop`). Después:

1. Comprobaciones completas de los dos paquetes (apartado anterior).
2. Versión en los dos paquetes: `npm version X.Y.Z --no-git-tag-version` en `backend/` y en `frontend/` (actualiza
   también los `package-lock.json`).
3. `fechaVersion` de `backend/package.json` con la fecha del día (`AAAA-MM-DD`): es la que muestra «Acerca de».
4. Regenerar la documentación: `node docs/generar-html.mjs` (pone la versión nueva en la cabecera y regenera también
   el manual del fotógrafo que abre la web, `frontend/public/ayuda/manual-del-fotografo.html`).
5. `CHANGELOG.md`: lo de «[Sin publicar]» pasa a «[X.Y.Z] - AAAA-MM-DD», con sus apartados (Añadido, Cambiado,
   Corregido, Eliminado) y las **Notas de despliegue**: qué hay que hacer en el NAS (migración de la base de datos,
   variables nuevas, cambios en el Compose) o que no hay pasos obligatorios. Arriba queda una sección «[Sin
   publicar]» vacía y al final, el enlace a la release de la versión.
6. Commit en `develop`: «Versión X.Y.Z: <resumen>».

Después se fusiona en `main`, se etiqueta y se sube:

```
git checkout main
git pull
git merge --no-ff develop -m "Release X.Y.Z"
git tag -a vX.Y.Z -m "Versión X.Y.Z"
git push origin main
git push origin vX.Y.Z
git checkout develop
git merge --ff-only main
git push origin develop
```

La fusión rápida del final pone `develop` al día con `main`: las dos ramas quedan en el commit «Release X.Y.Z» y el
siguiente trabajo sale de ahí.

Por último, se crea la release en GitHub con la entrada de la versión del `CHANGELOG.md` (copiada en un fichero
temporal) y se comprueba que el workflow de las imágenes ha terminado bien (también en la pestaña «Actions» de
GitHub):

```
gh release create vX.Y.Z --title "Versión X.Y.Z" --notes-file <fichero-con-las-notas> --latest --verify-tag
gh run list --workflow docker-publish.yml --limit 1
```

El push de `main` es lo que pone la versión en GHCR. **Publicar no cambia nada en el NAS**: la versión nueva solo da
servicio después del despliegue y el corte que se describen más abajo.

## Construcción y publicación de las imágenes Docker

### El workflow

`.github/workflows/docker-publish.yml` se ejecuta con cada push a `main` (y solo entonces). Construye las dos
imágenes a partir de `backend/Dockerfile` y `frontend/Dockerfile` y las publica en GitHub Container Registry (GHCR)
con dos etiquetas cada una:

| Imagen | Etiquetas |
|---|---|
| `ghcr.io/sestevez5/portoliosfotograficos-backend` | `:latest` y `:<sha>` |
| `ghcr.io/sestevez5/portoliosfotograficos-frontend` | `:latest` y `:<sha>` |

`<sha>` es el sha **completo** (40 caracteres) del commit de `main` que se ha subido, es decir, el commit «Release
X.Y.Z», que es también al que apunta el tag `vX.Y.Z`. `:latest` cambia con cada push a `main`; `:<sha>` no cambia
nunca. Las imágenes son públicas: el NAS las descarga sin `docker login`.

Qué es un registro de imágenes, cómo se consultan las versiones publicadas y cómo se trabaja con ellas está explicado
en [GitHub Container Registry (ghcr.io)](ghcr.md).

![De la publicación a la imagen: el push a main dispara GitHub Actions, que construye y publica en GHCR las imágenes con las etiquetas latest y sha; en el NAS, docker compose pull y up -d en el proyecto en reserva](imagenes/ciclo-de-vida-del-desarrollo/publicacion-de-imagenes.svg)

### Los dos ficheros Compose

| Fichero | Dónde se usa | Qué hace |
|---|---|---|
| `docker-compose.yml` | En el NAS (es lo único del repositorio que va allí) y en local | Dos servicios, `backend` y `frontend`, en la red interna `portfolio`, con las imágenes de GHCR. Solo el `frontend` publica un puerto (`FRONTEND_PORT`). |
| `docker-compose.override.yml` | Solo en el equipo de desarrollo; nunca se copia al NAS | Añade `build:` a los dos servicios. Docker Compose lo aplica solo cuando está junto a `docker-compose.yml`, así que en local las imágenes se construyen desde el código en lugar de descargarse. |

Para probar en local exactamente las imágenes publicadas, se ignora el override con
`docker compose -f docker-compose.yml …` (ver «Probar las imágenes publicadas» en `CONTRIBUTING.md`).

### Variables

| Variable | Para qué |
|---|---|
| `FOTOS_PATH` | Carpeta del host con las fotos, montada en `/app/fotos`. Obligatoria. |
| `DATOS_PATH` | Carpeta del host con los datos (base de datos, logos, miniaturas, fotos de perfil), montada en `/app/datos`. En el NAS, siempre definida; sin ella, los datos van en el volumen interno `datos-internos`. |
| `FRONTEND_PORT` | Puerto del host por el que se abre la web (por defecto 8080). |
| `PUBLIC_URL` | Dirección con la que se abre la web, sin `/` al final. Con ella se construyen los enlaces de los correos, las URL canónicas, el `sitemap.xml`, la línea `Sitemap` de `robots.txt` y las vistas previas al compartir. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM` | Servidor de correo para los enlaces de «¿Has olvidado tu contraseña?». Sin `SMTP_HOST` no se envía nada. |

El detalle de cada una está en `.env.example` y en la guía del NAS. En los proyectos del NAS creados con la
aplicación Docker de UGOS Pro, estos valores van escritos en el propio fichero Compose del proyecto en lugar de en un
`.env`. Ese fichero contiene la contraseña del correo: no se sube a git ni se copia a mano en mensajes o documentos.

### Qué versión está corriendo

En la web, el botón «?» de la franja superior abre «Acerca de», con la versión de la aplicación y la de la base de
datos y sus fechas. Lo mismo, en JSON, en `/api/acerca-de`:

```
curl -s http://<ip-del-nas>:<puerto>/api/acerca-de
```

### Recomendación: fijar la imagen por su sha

En cada proyecto del NAS conviene fijar las dos imágenes por el sha del commit de su versión en lugar de usar
`:latest`:

```
image: ghcr.io/sestevez5/portoliosfotograficos-backend:<sha-completo>
image: ghcr.io/sestevez5/portoliosfotograficos-frontend:<sha-completo>
```

Así, un `docker compose pull` (o un «Actualizar imagen» en UGOS) por descuido no cambia la versión que da servicio,
la reserva no se actualiza sola, y se sabe exactamente qué versión tiene cada proyecto con solo leer su Compose. Las
dos imágenes deben llevar el mismo sha. Para conocer el de una versión, en el repositorio:

```
git rev-parse vX.Y.Z^{commit}
```

Por ejemplo, `git rev-parse v2.9.0^{commit}` da el sha del commit «Release 2.9.0». Si `main` recibiera un push que no
es una versión, `:latest` cambiaría, pero los proyectos fijados por sha no.

## Despliegue en el NAS: el pivote entre dos proyectos

La regla es: **nunca se toca lo publicado**. La versión nueva se instala en un segundo proyecto, que se machaca; se
prueba ahí; y solo cuando está bien se cambia el dominio de un proyecto a otro y se para el anterior, que se
conserva como vuelta atrás.

### Los dos proyectos gemelos

En el NAS hay dos proyectos Docker Compose iguales, cada uno en su carpeta de `/volume1/docker/`:

| Proyecto | Carpeta | Puerto (hoy) | Contenedores |
|---|---|---|---|
| A | `/volume1/docker/portfolio-fotografico/` | 8085 | `portfolio-fotografico-backend-1`, `portfolio-fotografico-frontend-1` |
| B | `/volume1/docker/portfolio-fotografico-bis/` | 8086 | `portfolio-fotografico-bis-backend-1`, `portfolio-fotografico-bis-frontend-1` |

Cada uno tiene su propio `docker-compose.yaml` (el fichero del proyecto de la aplicación Docker de UGOS Pro), su
propia carpeta `contenido/` (`fotos/` y `datos/`) y su propio puerto. Los puertos pueden ser otros; lo que importa es
que sean distintos y que cada Compose apunte a **su** carpeta `contenido`.

En cada momento, uno de los dos es **el publicado**: al que apunta el túnel de Cloudflare del dominio público, en
marcha. El otro está **en reserva**: parado, con la versión anterior y los datos que tenía cuando dejó de estar
publicado. Hacen falta dos copias de las fotos en el NAS (una por proyecto): hay que tener espacio para ello.

En los comandos de abajo, `<publicado>` y `<reserva>` son los nombres de las carpetas (`portfolio-fotografico` o
`portfolio-fotografico-bis`, según a cuál le toque cada papel), y `<puerto-publicado>` y `<puerto-reserva>`, sus
puertos. Se ejecutan por SSH en el NAS (`ssh <usuario-del-nas>@<ip-del-nas>`), con `sudo`.

![Pivote entre los dos proyectos: 1, instantánea y copia de los datos de A (publicado) a B (reserva); 2, versión nueva en B y pruebas desde la red local con A dando servicio; 3, corte: A congelado y Cloudflare pasa del puerto de A al de B; 4, A queda parado como vuelta atrás y B es el publicado](imagenes/ciclo-de-vida-del-desarrollo/pivote-entre-proyectos.svg)

### a. Copia de seguridad

Antes de nada, una instantánea de la carpeta compartida `docker` con la función de instantáneas de UGOS Pro (ver
«Copias de seguridad» en la guía del NAS). Guarda a la vez los dos proyectos, con sus bases de datos y sus fotos.

Lee también las «Notas de despliegue» de la versión en `CHANGELOG.md`: si piden cambios en el Compose o en las
variables, se aplican en el paso d.

### b. Apartar el contenido antiguo de la reserva

El `contenido` de la reserva es el de la versión anterior a la anterior. No se borra: se renombra, y se crea la
carpeta vacía que recibirá la copia.

```
cd /volume1/docker
sudo docker compose -f <reserva>/docker-compose.yaml stop
sudo mv <reserva>/contenido <reserva>/contenido.anterior-<fecha>
sudo mkdir -p <reserva>/contenido/datos/BD
```

Cuando la versión nueva lleve un tiempo publicada sin problemas, `contenido.anterior-<fecha>` se puede borrar para
recuperar espacio: ya no es la vuelta atrás (lo es el proyecto parado entero).

### c. Copiar los datos del publicado a la reserva

Las fotos y los datos que no son la base de datos se copian con `rsync`, sin la carpeta `BD/`:

```
sudo rsync -a --exclude '/datos/BD/' <publicado>/contenido/ <reserva>/contenido/
```

La base de datos se copia **en caliente**, con la función de copia de seguridad de SQLite, ejecutada dentro del
backend del publicado (que sigue dando servicio):

```
sudo docker exec <publicado>-backend-1 node -e "require('better-sqlite3')('datos/BD/portfolio.db').backup('datos/BD/traslado.db').then(() => console.log('ok'))"
sudo mv <publicado>/contenido/datos/BD/traslado.db <reserva>/contenido/datos/BD/portfolio.db
```

El primer comando escribe `traslado.db` en `/app/datos/BD/` del contenedor, que es `<publicado>/contenido/datos/BD/`
en el NAS; el segundo la mueve a la reserva con el nombre que espera el backend.

**Por qué no se puede copiar con** `cp`. La base de datos trabaja en modo WAL: los cambios recientes se escriben primero en
`portfolio.db-wal` y SQLite los pasa a `portfolio.db` de vez en cuando. Con el backend en marcha, `portfolio.db` sola
no tiene los últimos cambios, y si se copia justo cuando SQLite está volcando el WAL, la copia puede quedar dañada.
Copiar también el `-wal` no lo arregla, porque los dos ficheros no se copian en el mismo instante. Parar el backend
tampoco basta: no cierra la base de datos al pararse, así que el `-wal` puede seguir ahí. `backup()` hace la copia a
través de SQLite, con todo lo que hay en los dos ficheros, de forma coherente y en un único fichero, sin parar nada.

![Copiar la base de datos en caliente: con cp, la copia de portfolio.db no tiene los cambios que están en portfolio.db-wal y puede quedar dañada; backup() de SQLite produce traslado.db completa y en un solo fichero, que se mueve a la reserva como portfolio.db](imagenes/ciclo-de-vida-del-desarrollo/copia-de-la-bd-en-caliente.svg)

Entre el `rsync` y el `backup()` puede subirse alguna foto: la copia de prueba no tiene por qué ser perfecta. La que
cuenta es la del corte (paso g), con el publicado congelado.

### d. Preparar el Compose de la reserva

El Compose de la reserva se hace a partir del del publicado, para que lleve la misma configuración (correo
incluido), cambiando solo cuatro cosas:

| Qué | Valor en la reserva |
|---|---|
| Imágenes | Las de la versión nueva, por su sha (`git rev-parse vX.Y.Z^{commit}`). |
| Rutas de `volumes` | Las de su carpeta: `/volume1/docker/<reserva>/contenido/…`. |
| Puerto (`ports`) | El suyo: `"<puerto-reserva>:80"`. |
| `PUBLIC_URL` | Para las pruebas, `http://<ip-del-nas>:<puerto-reserva>`. |

Se hace con `sed` y se comprueba con `diff`, para no copiar a mano la contraseña del correo:

```
cd /volume1/docker
sudo cp <reserva>/docker-compose.yaml <reserva>/docker-compose.yaml.anterior
sudo sed -e "s#/<publicado>/contenido#/<reserva>/contenido#g" \
  -e "s#\"<puerto-publicado>:80\"#\"<puerto-reserva>:80\"#" \
  -e "s#\(portoliosfotograficos-[a-z]*\):[^\"[:space:]]*#\1:<sha-completo>#g" \
  -e "s#PUBLIC_URL: .*#PUBLIC_URL: \"http://<ip-del-nas>:<puerto-reserva>\"#" \
  <publicado>/docker-compose.yaml | sudo tee <reserva>/docker-compose.yaml > /dev/null
sudo diff <publicado>/docker-compose.yaml <reserva>/docker-compose.yaml
```

El `diff` debe mostrar solo esas cuatro diferencias. Si el puerto está escrito sin comillas (`- 8085:80`) o
`PUBLIC_URL` con otro formato, el `sed` no lo cambia: se corrige a mano y se vuelve a comprobar. Si la versión trae
cambios en el Compose (lo dicen sus «Notas de despliegue»), se aplican ahora, sobre el de la reserva. Si el proyecto
usa un `.env` en lugar de valores escritos en el Compose, se hace lo mismo con el `.env`.

### e. Arrancar la reserva con la versión nueva

```
cd /volume1/docker/<reserva>
sudo docker compose pull
sudo docker compose up -d --force-recreate
sudo docker compose ps
```

Los dos contenedores deben quedar en marcha y el `backend`, `healthy`. Si la versión cambia el esquema de la base de
datos, la migración se aplica sola al arrancar, sobre la copia: la base de datos del publicado no se toca.

**Cuidado: «Iniciar» no aplica un Compose modificado.** «Iniciar» en la aplicación Docker de UGOS Pro, igual que
`docker compose start`, arranca los contenedores que ya existían, tal como estaban: con la imagen, las rutas, el
puerto y la red de antes. Ya ha pasado: el `frontend` arrancó sin red y se reiniciaba sin parar con el error
`host not found in upstream "backend:3000"`. Para aplicar los cambios hay que recrear los contenedores con
`docker compose up -d` (en UGOS, «Implementar» o «Reconstruir»).

### f. Probar en la red local

Con el publicado dando servicio como siempre, desde un equipo de la red local:

1. `http://<ip-del-nas>:<puerto-reserva>/api/acerca-de` muestra la versión nueva (y, si ha cambiado, la versión nueva
   de la base de datos).
2. La portada muestra los fotógrafos; se entra en un portfolio y en una colección y las fotos y las miniaturas se
   ven; el visor abre las fotos.
3. Se puede iniciar sesión y «Acerca de» muestra la versión y la fecha nuevas.
4. Lo propio de la versión (lo que dice su entrada del `CHANGELOG.md`) funciona.
5. El registro del backend no tiene errores: `sudo docker compose logs backend` (en la carpeta de la reserva), o el
   registro del contenedor `<reserva>-backend-1` en la aplicación Docker.

Si algo falla, el publicado sigue intacto: se corrige (en el código, con una versión nueva, o en el Compose de la
reserva) y se repite desde el paso que haga falta.

### g. Corte

1. **Congelar el publicado**, para que nadie escriba: `sudo docker compose -f <publicado>/docker-compose.yaml stop frontend`.
   Con el `frontend` parado nadie llega a la aplicación, pero el `backend` sigue en marcha para poder copiar la base
   de datos.
2. Si ha pasado tiempo desde la copia del paso c (o se ha usado la aplicación entretanto), repetir el paso c con la
   reserva parada (`sudo docker compose -f <reserva>/docker-compose.yaml stop`): primero el `rsync`, después borrar
   la base de datos de la prueba (`sudo rm -f <reserva>/contenido/datos/BD/portfolio.db*`, que también borra sus
   `-wal` y `-shm`) y por último el `backup()` y el `mv`. Así la reserva tiene exactamente lo último del publicado.
3. En el Compose de la reserva, `PUBLIC_URL` pasa a ser `https://<dominio-público>`, y se aplica con
   `sudo docker compose up -d` en su carpeta.
4. En Cloudflare (Zero Trust → Networks → Tunnels → el túnel → Public Hostname), editar el nombre del dominio
   público y cambiar en su servicio el puerto del publicado por el de la reserva
   (`http://<ip-del-nas>:<puerto-reserva>`, o la dirección que use el túnel).
5. Comprobar en `https://<dominio-público>`: `/api/acerca-de` da la versión nueva, se ven las fotos y se puede
   iniciar sesión.

**Comprobaciones de SEO tras el corte.** `PUBLIC_URL` debe ser exactamente la dirección pública, porque con ella se
generan todas las URL absolutas:

1. `https://<dominio-público>/robots.txt` termina con la línea `Sitemap: https://<dominio-público>/sitemap.xml`.
2. `https://<dominio-público>/sitemap.xml` lista las páginas con `https://<dominio-público>/…`, nunca con la IP del
   NAS, el puerto de pruebas o `localhost`.
3. El código fuente de una página (por ejemplo, la de un fotógrafo) lleva `<link rel="canonical"
   href="https://<dominio-público>/…">` y `og:url` y `og:image` con el mismo dominio.

Si sale la dirección de las pruebas, `PUBLIC_URL` no se ha cambiado o no se ha aplicado con `up -d`.

### h. Despublicar el anterior

El que estaba publicado se para entero y se queda así, **nunca se borra**: es la copia para volver atrás.

```
sudo docker compose -f <publicado>/docker-compose.yaml stop
```

En la aplicación Docker, «Detener» el proyecto. Los contenedores llevan `restart: unless-stopped`: al estar parados a
mano, no vuelven a arrancar al reiniciar el NAS. **No hay que darle a «Iniciar»**: sus datos ya no están al día y
cualquier cambio que se hiciera en él se perdería.

### i. Los papeles se intercambian

El proyecto nuevo es ahora el publicado, y el anterior, la reserva para la próxima versión, que se instalará en él
machacando su contenido (pasos b a e).

![Intercambio de papeles: tras publicar N, A está publicado y B parado con N-1; tras N+1, B publicado y A parado con N; tras N+2, A publicado y B parado con N+1; tras N+3, B publicado y A parado con N+2. Cloudflare apunta alternativamente a 8085 y 8086](imagenes/ciclo-de-vida-del-desarrollo/intercambio-de-papeles.svg)

| Momento | A (`portfolio-fotografico`) | B (`portfolio-fotografico-bis`) | Cloudflare apunta a |
|---|---|---|---|
| Tras publicar N | Versión N, publicado | Versión N-1, parado (reserva) | Puerto de A |
| Tras publicar N+1 | Versión N, parado (reserva) | Versión N+1, publicado | Puerto de B |
| Tras publicar N+2 | Versión N+2, publicado | Versión N+1, parado (reserva) | Puerto de A |

### Volver atrás

Si después del corte aparece un problema grave en la versión nueva:

1. En Cloudflare, el dominio vuelve al puerto del anterior.
2. Se arranca el anterior: `sudo docker compose up -d` en su carpeta (con su `PUBLIC_URL`, que sigue siendo la
   pública).
3. Se para el nuevo: `sudo docker compose stop` en su carpeta.

**Se pierde lo que se haya escrito en el nuevo desde el corte** (fotos subidas, cambios, registros): el anterior
tiene los datos del momento del corte. Si la versión nueva migró el esquema de la base de datos, la anterior no
podría abrir los datos nuevos, pero no hace falta: abre los suyos, que no se han tocado. Si hay que recuperar algo
escrito en el nuevo, se hace a mano antes de volver a publicarlo.

## Lista de comprobación del día de la publicación

1. En el repositorio: versión publicada (tag `vX.Y.Z` en `main`, release en GitHub) y workflow de las imágenes
   terminado bien.
2. Leídas las «Notas de despliegue» de la versión en `CHANGELOG.md`.
3. Sha de la versión anotado: `git rev-parse vX.Y.Z^{commit}`.
4. Identificados el publicado (al que apunta Cloudflare) y la reserva (el parado).
5. Instantánea de la carpeta compartida `docker` hecha.
6. Reserva parada y su `contenido` apartado (renombrado, no borrado).
7. Fotos y datos copiados con `rsync` (sin `datos/BD/`) y base de datos copiada con `backup()` y movida a la reserva.
8. Compose de la reserva con las imágenes por sha, sus rutas, su puerto y `PUBLIC_URL` de pruebas; revisado con `diff`.
9. Reserva arrancada con `docker compose up -d --force-recreate` (no con «Iniciar»), contenedores en marcha y backend `healthy`.
10. Pruebas en la red local: `/api/acerca-de` con la versión nueva, fotógrafos, fotos, inicio de sesión, «Acerca de» y registro del backend sin errores.
11. Publicado congelado (`stop frontend`) y, si ha pasado tiempo, copia de datos repetida.
12. `PUBLIC_URL` de la reserva cambiada a `https://<dominio-público>` y aplicada con `up -d`.
13. Cloudflare apuntando al puerto de la reserva.
14. Comprobado en `https://<dominio-público>`: versión, fotos, sesión, `robots.txt`, `sitemap.xml` y URL canónica con el dominio público.
15. Anterior parado del todo (`docker compose stop`), sin borrar.
16. Anotado qué proyecto es ahora el publicado y con qué versión.
