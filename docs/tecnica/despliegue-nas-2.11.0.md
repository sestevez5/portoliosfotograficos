# Despliegue de la 2.11.0 en el NAS: pivote a `portfolio-fotografico`

Guía concreta de un despliegue, para seguirla paso a paso. `<ip-del-nas>`, `<usuario-del-nas>` y `<dominio-público>`
son la dirección del NAS en la red local, el usuario con el que se entra por SSH y el dominio público de la web.

Procedimiento: el pivote entre los dos proyectos (`docs/tecnica/ciclo-de-vida-del-desarrollo.md`, «Despliegue en el
NAS»). **Nunca se toca lo publicado**: la 2.11.0 se monta en el proyecto en reserva con una copia de los datos, se
prueba desde la red local y, cuando está bien, Cloudflare pasa a apuntar a ella y el anterior se para y se conserva
como vuelta atrás. Esta vez va al revés que en la 2.10.0: lo publicado es el `bis` y la reserva,
`portfolio-fotografico`.

## Situación de partida (comprobada el 31-12-2026)

| | `portfolio-fotografico-bis` | `portfolio-fotografico` |
|---|---|---|
| Papel | **Publicado** (`https://<dominio-público>`) | **Reserva** (vuelta atrás) |
| Versión | 2.10.0 (imagen fijada `:8d2681a6…`) | 2.9.0 (imágenes `:latest`) |
| Estado | En marcha desde hace 7 días, backend `healthy` | Parado |
| Puerto | **8085** (al que apunta hoy el túnel de Cloudflare) | **8086** |
| Datos | Los actuales: 294 fotos, 308 MB | Los del corte de la 2.10.0: se apartan |
| Versión de la BD | 20 | 20 |

- **Hay que corregir `PUBLIC_URL`.** En el Compose del `bis` quedó `PUBLIC_URL: "http://<ip-del-nas>:8085"`
  escrito tal cual, con el marcador de la guía anterior. Por eso `robots.txt`, `sitemap.xml`, las canónicas y los
  enlaces de los correos de recuperación de contraseña llevan hoy esa dirección, que no existe. Esta guía lo deja bien
  en el corte (paso g). Si el despliegue no va a ser enseguida, se puede corregir ya en lo publicado con el apartado
  «Antes de empezar».
- La 2.11.0 **no cambia el esquema** de la base de datos (sigue en la 20): no hay migración.
- **No hay cambios en el Compose ni en las variables.**
- Los logos de los fotógrafos se redibujan: los guardados se regeneran solos la primera vez que se piden.
- Espacio: el volumen tiene 8,4 TB libres; la copia ocupa unos 310 MB.

Al terminar, los papeles se invierten: `portfolio-fotografico` (8086) será el publicado con la 2.11.0 y el `bis`
(8085) quedará parado con la 2.10.0 como vuelta atrás.

Tu usuario del NAS está en el grupo `docker`, así que los comandos `docker` van sin `sudo`; los que mueven
o crean ficheros llevan `sudo`, porque algunos son de `root`.

---

## Variables de la sesión

Lo primero, nada más entrar por SSH, y **en la misma sesión** que todos los pasos siguientes (si la cierras, vuelve
a definirlas):

```bash
ssh <usuario-del-nas>@<ip-del-nas>
IP_NAS=<ip-del-nas>
DOMINIO=<dominio-público>
echo "$IP_NAS $DOMINIO"
```

Sustituye los marcadores por los valores reales **antes** de pegar las dos líneas. Si se pegan tal cual, la terminal
responde `syntax error` y no hay que seguir: los marcadores `<…>` no son válidos en una asignación. El `echo` debe
mostrar la IP y el dominio reales (el dominio sin `https://` ni barra final).

## Antes de empezar: corregir `PUBLIC_URL` en lo publicado (opcional)

Solo si el despliegue de la 2.11.0 no se va a hacer enseguida. Deja la web parada unos segundos:

```bash
cd /volume1/docker/portfolio-fotografico-bis
sudo sed -i "s#PUBLIC_URL: .*#PUBLIC_URL: https://$DOMINIO#" docker-compose.yaml
grep PUBLIC_URL docker-compose.yaml
docker compose up -d
```

El `grep` debe mostrar `PUBLIC_URL: https://` seguido del dominio real. Después, `https://<dominio-público>/robots.txt`
debe terminar con `Sitemap: https://<dominio-público>/sitemap.xml`.

## a. Copia de seguridad

1. En UGOS Pro, haz una **instantánea de la carpeta compartida `docker`**: guarda a la vez los dos proyectos, con sus
   bases de datos y sus fotos.
2. Sitúate:

```bash
cd /volume1/docker
```

## b. Apartar el contenido antiguo de `portfolio-fotografico`

No se borra, se renombra:

```bash
sudo mv portfolio-fotografico/contenido portfolio-fotografico/contenido.anterior-2026-12-31
sudo mkdir -p portfolio-fotografico/contenido/datos/BD
```

**Comprueba:** `ls portfolio-fotografico` muestra `contenido`, `contenido.anterior-2026-12-31`,
`contenido.antiguo-2026-10` y los dos `docker-compose.yaml…`.

## c. Copiar los datos del publicado a `portfolio-fotografico`

Fotos y demás datos, sin la base de datos (las barras finales de las dos rutas importan):

```bash
sudo rsync -a --exclude '/datos/BD/' portfolio-fotografico-bis/contenido/ portfolio-fotografico/contenido/
```

**Comprueba** que las dos dan el mismo número de fotos (294 hoy):

```bash
find portfolio-fotografico-bis/contenido/fotos -type f | wc -l
find portfolio-fotografico/contenido/fotos -type f | wc -l
```

La base de datos, **en caliente**, con la copia de seguridad de SQLite hecha por el backend del publicado (que sigue
dando servicio). Debe responder `ok`:

```bash
docker exec portfolio-fotografico-bis-backend-1 node -e "require('better-sqlite3')('datos/BD/portfolio.db').backup('datos/BD/traslado.db').then(() => console.log('ok'))"
sudo mv portfolio-fotografico-bis/contenido/datos/BD/traslado.db portfolio-fotografico/contenido/datos/BD/portfolio.db
ls -l portfolio-fotografico/contenido/datos/BD/
```

Debe aparecer **solo `portfolio.db`**, sin `-wal` ni `-shm`.

## d. Preparar el Compose de `portfolio-fotografico`

Se rehace a partir del del publicado (así lleva la misma configuración, correo incluido) cambiando solo cuatro
cosas. Primero guarda el actual:

```bash
sudo cp portfolio-fotografico/docker-compose.yaml portfolio-fotografico/docker-compose.yaml.anterior-2.9.0
```

Genera el nuevo:

```bash
sed -e 's#/portfolio-fotografico-bis/contenido#/portfolio-fotografico/contenido#g' \
    -e 's#"8085:80"#"8086:80"#' \
    -e 's#\(portoliosfotograficos-[a-z]*\):8d2681a64df0768e614d8d4ca92be5ea24d4d679#\1:c43010bd8d4e851b79262bea8123569c6b066415#g' \
    -e "s#PUBLIC_URL: .*#PUBLIC_URL: \"http://$IP_NAS:8086\"#" \
    portfolio-fotografico-bis/docker-compose.yaml | sudo tee portfolio-fotografico/docker-compose.yaml > /dev/null
diff portfolio-fotografico-bis/docker-compose.yaml portfolio-fotografico/docker-compose.yaml
```

| Cambio | Por qué |
|---|---|
| Imágenes `:8d2681a6…` → `:c43010bd8d4e851b79262bea8123569c6b066415` | La 2.11.0 fijada por su commit: si mañana se publica otra versión, este proyecto no cambia |
| Rutas `/portfolio-fotografico-bis/contenido` → `/portfolio-fotografico/contenido` | Que use su propia copia de los datos (pasos b y c) |
| Puerto `8085` → `8086` | Para que no choque con el publicado |
| `PUBLIC_URL` → `http://<ip-del-nas>:8086` | Mientras pruebas, que los enlaces que genera (correos, sitemap, canónicas) apunten a esta copia |

El `diff` debe mostrar **solo** las dos imágenes, las dos rutas de `volumes`, el puerto y `PUBLIC_URL`, cada una con
su versión anterior (`<`) y la nueva (`>`). En la nueva `PUBLIC_URL` debe aparecer la IP real, nunca `<ip-del-nas>`.
Si sale otra cosa, o falta alguna, corrígelo a mano y repite el `diff`.

## e. Arrancar `portfolio-fotografico` con la 2.11.0

```bash
cd /volume1/docker/portfolio-fotografico
docker compose pull
docker compose up -d --force-recreate
docker compose ps
```

El backend debe quedar `Up … (healthy)` y el frontend `Up`, con `0.0.0.0:8086->80/tcp`.

**Ojo:** «Iniciar» en la aplicación Docker de UGOS Pro **no aplica** el Compose modificado (arranca los contenedores
viejos, con la 2.9.0). Hay que usar `docker compose up -d` (o «Implementar»/«Reconstruir» en UGOS).

## f. Probar en la red local

Con el publicado dando servicio como siempre:

```bash
# Versión: 8086 debe decir 2.11.0 y el publicado (8085) 2.10.0 (base de datos 20 en los dos)
curl -s http://localhost:8086/api/acerca-de; echo
curl -s http://localhost:8085/api/acerca-de; echo

# Registro del backend nuevo: sin errores ni avisos de fotógrafos sin carpeta
docker compose logs --tail=30 backend
```

En el navegador, `http://<ip-del-nas>:8086`:

1. «?» → «Acerca de»: versión 2.11.0, del 31-12-2026.
2. **Logos**: las firmas de los fotógrafos se ven con trazo continuo. Amplía el navegador (Ctrl + rueda) sobre tu
   página: las líneas no se cortan ni se pixelan.
3. Entra en una colección: las fotos y las miniaturas se ven y el visor las abre. Bajo las fotos sin título no
   aparece nada (ya no sale «Sin título»).
4. **Marco**: en la franja superior de la colección, «Sin marco» y tres rectángulos (fino, medio y grueso). Cada uno
   cambia el grosor del borde de las miniaturas y del visor; al recargar se mantiene el elegido.
5. «Recursos»: aparecen el de nitidez y «RGB frente a HSL y HSV»; en este último, el simulador de «Pruébalo tú»
   responde a los deslizadores, en el tema oscuro y en el claro.
6. **Compartir**: el enlace de tu página de fotógrafo se abre sin franja superior ni botones de mantenimiento, también
   al entrar en un portfolio y en una colección.
7. Inicia y cierra sesión.

Mientras tanto, `https://<dominio-público>` sigue igual, con la 2.10.0.

Si algo falla, el publicado no se ha tocado: me lo dices, lo corregimos y se repite desde el paso que haga falta.

## g. Corte

1. **Congelar el publicado** (nadie llega a la aplicación, pero su backend sigue en marcha para copiar la BD):

```bash
cd /volume1/docker
docker compose -f portfolio-fotografico-bis/docker-compose.yaml stop frontend
```

2. **Rehacer la copia de los datos** con lo último del publicado (si entre la prueba y el corte se ha usado la web,
   la copia del paso c ya no está al día; y lo que hayas probado en la 2.11.0 se descarta):

```bash
docker compose -f portfolio-fotografico/docker-compose.yaml stop
sudo rsync -a --delete --exclude '/datos/BD/' portfolio-fotografico-bis/contenido/ portfolio-fotografico/contenido/
sudo rm -f portfolio-fotografico/contenido/datos/BD/portfolio.db*
docker exec portfolio-fotografico-bis-backend-1 node -e "require('better-sqlite3')('datos/BD/portfolio.db').backup('datos/BD/traslado.db').then(() => console.log('ok'))"
sudo mv portfolio-fotografico-bis/contenido/datos/BD/traslado.db portfolio-fotografico/contenido/datos/BD/portfolio.db
ls -l portfolio-fotografico/contenido/datos/BD/
```

   `--delete` quita de la copia lo que no esté en el publicado (por ejemplo, una foto subida durante las pruebas).

3. **`PUBLIC_URL` a la dirección pública** y arrancar la 2.11.0:

```bash
cd /volume1/docker/portfolio-fotografico
sudo sed -i "s#PUBLIC_URL: .*#PUBLIC_URL: https://$DOMINIO#" docker-compose.yaml
grep PUBLIC_URL docker-compose.yaml
docker compose up -d
docker compose ps
```

   El `grep` debe mostrar `PUBLIC_URL: https://` seguido del dominio real. **No sigas** si muestra `<dominio-público>`,
   una IP o queda vacío: es lo que pasó en la 2.10.0.

4. **Cloudflare**: Zero Trust → Networks → Tunnels → el túnel → Public Hostname → `<dominio-público>` → Edit, y en el
   servicio cambia el puerto **8085** por **8086** (`http://<ip-del-nas>:8086`). Guarda.

5. **Comprobar** en `https://<dominio-público>`: «Acerca de» dice 2.11.0, se ven las fotos y puedes iniciar sesión.

**Comprobaciones de SEO** (`PUBLIC_URL` debe ser exactamente la dirección pública). Desde el NAS:

```bash
curl -s https://$DOMINIO/robots.txt | tail -1
curl -s https://$DOMINIO/sitemap.xml | grep -m 3 '<loc>'
curl -s https://$DOMINIO/ | grep -o '<link rel="canonical"[^>]*>'
```

1. La primera línea debe ser `Sitemap: https://<dominio-público>/sitemap.xml`.
2. Las `<loc>` del sitemap, `https://<dominio-público>/…`, nunca con la IP, el puerto ni `&lt;ip-del-nas&gt;`.
3. La canónica, `https://<dominio-público>/`.

Si sale otra cosa, `PUBLIC_URL` no se ha cambiado o no se ha aplicado con `up -d`.

Como el sitemap ha tenido direcciones erróneas desde el 23-12, cuando esté bien vuelve a enviarlo en Google Search
Console (Sitemaps → `sitemap.xml` → Enviar) para que lo lea cuanto antes.

## h. Despublicar la 2.10.0

```bash
cd /volume1/docker
docker compose -f portfolio-fotografico-bis/docker-compose.yaml stop
```

El `bis` queda parado entero, **sin borrarlo**: es la vuelta atrás. No le des a «Iniciar»: sus datos dejan de estar
al día desde este momento.

Cuando la 2.11.0 lleve un tiempo funcionando sin problemas, puedes recuperar espacio borrando los contenidos
apartados que ya no sirven como vuelta atrás: `portfolio-fotografico/contenido.anterior-2026-12-31` (los datos de la
2.9.0), `portfolio-fotografico/contenido.antiguo-2026-10` y `portfolio-fotografico-bis/contenido.anterior-2026-12-23`
(los de la 2.7.0).

## Vuelta atrás (si hiciera falta)

1. Cloudflare: el servicio de `<dominio-público>`, otra vez al puerto **8085**.
2. Si no se corrigió `PUBLIC_URL` en el `bis` («Antes de empezar»), corrígelo ahora con esos mismos comandos.
3. `docker compose -f portfolio-fotografico-bis/docker-compose.yaml up -d` (vuelve la 2.10.0 con los datos del corte).
4. `docker compose -f portfolio-fotografico/docker-compose.yaml stop`.

Lo que se haya hecho en la 2.11.0 desde el corte no estará en la 2.10.0.

## Después: situación final

| | `portfolio-fotografico` | `portfolio-fotografico-bis` |
|---|---|---|
| Papel | **Publicado** | **Reserva** (vuelta atrás) |
| Versión | 2.11.0 (imagen fijada por su commit) | 2.10.0 |
| Estado | En marcha | Parado |
| Puerto | 8086 (túnel de Cloudflare) | 8085 |

La próxima versión se montará al revés: en `portfolio-fotografico-bis` (8085), copiando los datos de
`portfolio-fotografico`.
