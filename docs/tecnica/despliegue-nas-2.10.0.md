# Despliegue de la 2.10.0 en el NAS: pivote al `bis`

Guía concreta de un despliegue, para seguirla paso a paso. `<ip-del-nas>`, `<usuario-del-nas>` y `<dominio-público>`
son la dirección del NAS en la red local, el usuario con el que se entra por SSH y el dominio público de la web.

Procedimiento: el pivote entre los dos proyectos (`docs/tecnica/ciclo-de-vida-del-desarrollo.md`, «Despliegue en el
NAS»). **Nunca se toca lo publicado**: la 2.10.0 se monta en el proyecto en reserva con una copia de los datos, se
prueba desde la red local y, cuando está bien, Cloudflare pasa a apuntar a ella y el anterior se para y se conserva
como vuelta atrás.

## Situación de partida (comprobada el 23-12-2026)

| | `portfolio-fotografico` | `portfolio-fotografico-bis` |
|---|---|---|
| Papel | **Publicado** (`https://<dominio-público>`) | **Reserva** |
| Versión | 2.9.0 (imágenes `:latest`) | 2.7.0 (imagen fijada `:3dfc65ba…`) |
| Estado | En marcha desde hace 3 días, backend `healthy` | Parado |
| Puerto | **8086** (al que apunta hoy el túnel de Cloudflare) | **8085** |
| Datos | Los actuales: 289 fotos, 302 MB | Antiguos (los del 20-12): se apartan |
| Versión de la BD | 20 | — |

- La 2.10.0 **no cambia el esquema** de la base de datos (sigue en la 20): no hay migración. Los nuevos límites de longitud (200 caracteres para la descripción de un portfolio o una colección, 30 para el título de una foto) son reglas de negocio que comprueba la aplicación al guardar, no cambios en las columnas: SQLite guarda esos campos como texto sin longitud. Los textos que ya pasan del límite se conservan tal cual y solo se exige acortarlos al editar ese portfolio, colección o foto.
- **No hay cambios en el Compose ni en las variables**: no añade ninguna variable nueva.
- Espacio: el volumen tiene 8,4 TB libres; la copia ocupa unos 300 MB.

Al terminar, los papeles se invierten: el `bis` (8085) será el publicado con la 2.10.0 y `portfolio-fotografico`
(8086) quedará parado con la 2.9.0 como vuelta atrás.

Tu usuario del NAS está en el grupo `docker`, así que los comandos `docker` van sin `sudo`; los que mueven
o crean ficheros llevan `sudo`, porque algunos son de `root`.

---

## a. Copia de seguridad

1. En UGOS Pro, haz una **instantánea de la carpeta compartida `docker`**: guarda a la vez los dos proyectos, con sus
   bases de datos y sus fotos.
2. Conéctate y sitúate:

```bash
ssh <usuario-del-nas>@<ip-del-nas>
cd /volume1/docker
```

## b. Apartar el contenido antiguo del `bis`

No se borra, se renombra:

```bash
docker compose -f portfolio-fotografico-bis/docker-compose.yaml stop
sudo mv portfolio-fotografico-bis/contenido portfolio-fotografico-bis/contenido.anterior-2026-12-23
sudo mkdir -p portfolio-fotografico-bis/contenido/datos/BD
```

**Comprueba:** `ls portfolio-fotografico-bis` muestra `contenido`, `contenido.anterior-2026-12-23` y
`docker-compose.yaml`.

## c. Copiar los datos del publicado al `bis`

Fotos y demás datos, sin la base de datos (las barras finales de las dos rutas importan):

```bash
sudo rsync -a --exclude '/datos/BD/' portfolio-fotografico/contenido/ portfolio-fotografico-bis/contenido/
```

**Comprueba** que las dos dan el mismo número de fotos (289 hoy):

```bash
find portfolio-fotografico/contenido/fotos -type f | wc -l
find portfolio-fotografico-bis/contenido/fotos -type f | wc -l
```

La base de datos, **en caliente**, con la copia de seguridad de SQLite hecha por el backend del publicado (que sigue
dando servicio). Debe responder `ok`:

```bash
docker exec portfolio-fotografico-backend-1 node -e "require('better-sqlite3')('datos/BD/portfolio.db').backup('datos/BD/traslado.db').then(() => console.log('ok'))"
sudo mv portfolio-fotografico/contenido/datos/BD/traslado.db portfolio-fotografico-bis/contenido/datos/BD/portfolio.db
ls -l portfolio-fotografico-bis/contenido/datos/BD/
```

Debe aparecer **solo `portfolio.db`**, sin `-wal` ni `-shm`.

## d. Preparar el Compose del `bis`

Se rehace a partir del del publicado (así lleva la misma configuración, correo incluido) cambiando solo cuatro
cosas. Primero guarda el actual:

```bash
sudo cp portfolio-fotografico-bis/docker-compose.yaml portfolio-fotografico-bis/docker-compose.yaml.anterior-2.7.0
```

Genera el nuevo:

```bash
sed -e 's#/portfolio-fotografico/contenido#/portfolio-fotografico-bis/contenido#g' \
    -e 's#"8086:80"#"8085:80"#' \
    -e 's#\(portoliosfotograficos-[a-z]*\):latest#\1:8d2681a64df0768e614d8d4ca92be5ea24d4d679#g' \
    -e 's#PUBLIC_URL: .*#PUBLIC_URL: "http://<ip-del-nas>:8085"#' \
    portfolio-fotografico/docker-compose.yaml | sudo tee portfolio-fotografico-bis/docker-compose.yaml > /dev/null
diff portfolio-fotografico/docker-compose.yaml portfolio-fotografico-bis/docker-compose.yaml
```

| Cambio | Por qué |
|---|---|
| Imágenes `:latest` → `:8d2681a64df0768e614d8d4ca92be5ea24d4d679` | La 2.10.0 fijada por su commit: si mañana se publica otra versión, este proyecto no cambia |
| Rutas `/portfolio-fotografico/contenido` → `/portfolio-fotografico-bis/contenido` | Que use su propia copia de los datos (pasos b y c) |
| Puerto `8086` → `8085` | Para que no choque con el publicado |
| `PUBLIC_URL` → `http://<ip-del-nas>:8085` | Mientras pruebas, que los enlaces que genera (correos, sitemap, canónicas) apunten a esta copia |

El `diff` debe mostrar **solo** las dos imágenes, las dos rutas de `volumes`, el puerto y `PUBLIC_URL`, cada una con
su versión anterior (`<`) y la nueva (`>`). Si sale otra cosa, o falta alguna, corrígelo a mano y repite el `diff`.

## e. Arrancar el `bis` con la 2.10.0

```bash
cd /volume1/docker/portfolio-fotografico-bis
docker compose pull
docker compose up -d --force-recreate
docker compose ps
```

El backend debe quedar `Up … (healthy)` y el frontend `Up`, con `0.0.0.0:8085->80/tcp`.

**Ojo:** «Iniciar» en la aplicación Docker de UGOS Pro **no aplica** el Compose modificado (arranca los contenedores
viejos, con la 2.7.0). Hay que usar `docker compose up -d` (o «Implementar»/«Reconstruir» en UGOS).

## f. Probar en la red local

Con el publicado dando servicio como siempre:

```bash
# Versión: el bis debe decir 2.10.0 y el publicado 2.9.0 (base de datos 20 en los dos)
curl -s http://localhost:8085/api/acerca-de; echo
curl -s http://localhost:8086/api/acerca-de; echo

# Registro del backend nuevo: sin errores ni avisos de fotógrafos sin carpeta
docker compose logs --tail=30 backend
```

En el navegador, `http://<ip-del-nas>:8085`:

1. «?» → «Acerca de»: versión 2.10.0, del 23-12-2026.
2. La portada muestra los fotógrafos, con los iconos de compartir, editar y eliminar en la fila de totales de los
   tuyos, y «Tú» junto a tu nombre.
3. En tu página de fotógrafo: cabecera con fondo destacado, solo tu nombre, la fila «N portfolios - M colecciones -
   K fotos» y la franja «Portfolios» con la llave inglesa; «← Volver a la lista de fotógrafos» a la izquierda de tu
   firma.
4. Entra en un portfolio y en una colección: las fotos y las miniaturas se ven y el visor las abre.
5. Las descripciones largas se cortan con «Ver más», que las abre enteras.
6. «Gestionar portfolios» (la llave): «+ Nuevo portfolio» arriba y «Editar»/«Eliminar» en cada uno.
7. **Compartir**: copia el enlace de tu página de fotógrafo y ábrelo. Debe verse sin franja superior y sin ningún
   botón de compartir, editar, eliminar ni la llave, también al entrar en un portfolio y en una colección, y «Volver»
   solo debe llevarte a las páginas de lo compartido.
8. «Recursos»: solo aparece el de nitidez, con su número; en «Pruébalo tú» ya no está «Verás la foto en…».
9. Inicia y cierra sesión.

Mientras tanto, `https://<dominio-público>` sigue igual, con la 2.9.0.

Si algo falla, el publicado no se ha tocado: me lo dices, lo corregimos y se repite desde el paso que haga falta.

## g. Corte

1. **Congelar el publicado** (nadie llega a la aplicación, pero su backend sigue en marcha para copiar la BD):

```bash
cd /volume1/docker
docker compose -f portfolio-fotografico/docker-compose.yaml stop frontend
```

2. **Rehacer la copia de los datos** con lo último del publicado (si entre la prueba y el corte se ha usado la web,
   la copia del paso c ya no está al día; y lo que hayas probado en el `bis` se descarta):

```bash
docker compose -f portfolio-fotografico-bis/docker-compose.yaml stop
sudo rsync -a --delete --exclude '/datos/BD/' portfolio-fotografico/contenido/ portfolio-fotografico-bis/contenido/
sudo rm -f portfolio-fotografico-bis/contenido/datos/BD/portfolio.db*
docker exec portfolio-fotografico-backend-1 node -e "require('better-sqlite3')('datos/BD/portfolio.db').backup('datos/BD/traslado.db').then(() => console.log('ok'))"
sudo mv portfolio-fotografico/contenido/datos/BD/traslado.db portfolio-fotografico-bis/contenido/datos/BD/portfolio.db
ls -l portfolio-fotografico-bis/contenido/datos/BD/
```

   `--delete` quita del `bis` lo que no esté en el publicado (por ejemplo, una foto subida durante las pruebas).

3. **`PUBLIC_URL` a la dirección pública** y arrancar el `bis`:

```bash
cd /volume1/docker/portfolio-fotografico-bis
sudo sed -i 's#PUBLIC_URL: .*#PUBLIC_URL: https://<dominio-público>#' docker-compose.yaml
grep PUBLIC_URL docker-compose.yaml
docker compose up -d
docker compose ps
```

4. **Cloudflare**: Zero Trust → Networks → Tunnels → el túnel → Public Hostname → `<dominio-público>` → Edit, y en el
   servicio cambia el puerto **8086** por **8085** (`http://<ip-del-nas>:8085`). Guarda.

5. **Comprobar** en `https://<dominio-público>`: «Acerca de» dice 2.10.0, se ven las fotos y puedes iniciar sesión.

**Comprobaciones de SEO** (`PUBLIC_URL` debe ser exactamente la dirección pública):

1. `https://<dominio-público>/robots.txt` termina con `Sitemap: https://<dominio-público>/sitemap.xml`.
2. `https://<dominio-público>/sitemap.xml` lista las páginas con `https://<dominio-público>/…`, nunca con la IP ni el
   puerto 8085.
3. En el código fuente de tu página de fotógrafo, `<link rel="canonical" href="https://<dominio-público>/…">` y
   `og:url`/`og:image` con el mismo dominio.

Si sale la IP o el puerto, `PUBLIC_URL` no se ha cambiado o no se ha aplicado con `up -d`.

## h. Despublicar la 2.9.0

```bash
cd /volume1/docker
docker compose -f portfolio-fotografico/docker-compose.yaml stop
```

`portfolio-fotografico` queda parado entero, **sin borrarlo**: es la vuelta atrás. No le des a «Iniciar»: sus datos
dejan de estar al día desde este momento.

Cuando la 2.10.0 lleve un tiempo funcionando sin problemas, puedes borrar
`portfolio-fotografico-bis/contenido.anterior-2026-12-23` (los datos de la 2.7.0) para recuperar espacio.

## Vuelta atrás (si hiciera falta)

1. Cloudflare: el servicio de `<dominio-público>`, otra vez al puerto **8086**.
2. `docker compose -f portfolio-fotografico/docker-compose.yaml up -d` (vuelve la 2.9.0 con los datos del corte).
3. `docker compose -f portfolio-fotografico-bis/docker-compose.yaml stop`.

Lo que se haya hecho en la 2.10.0 desde el corte no estará en la 2.9.0.

## Después: situación final

| | `portfolio-fotografico-bis` | `portfolio-fotografico` |
|---|---|---|
| Papel | **Publicado** | **Reserva** (vuelta atrás) |
| Versión | 2.10.0 (imagen fijada por su commit) | 2.9.0 |
| Estado | En marcha | Parado |
| Puerto | 8085 (túnel de Cloudflare) | 8086 |

La próxima versión se montará al revés: en `portfolio-fotografico` (8086), copiando los datos del `bis`.
