# Casos de uso

Lista de todo lo que un usuario puede hacer hoy en la aplicación, con una descripción breve y las
condiciones para poder hacerlo. Pensada para quien necesita saber qué hace la aplicación sin leer el código.

Corresponde a la versión 2.12.0 de la aplicación, a 1 de enero de 2027.

## Actores

| Actor | Quién es | Qué puede hacer, en resumen |
|---|---|---|
| **Visitante** | Cualquiera que entra sin iniciar sesión. | Consultar el catálogo visible y los recursos publicados, registrarse, iniciar sesión y recuperar su contraseña. |
| **Fotógrafo** | Usuario registrado, con su página de fotógrafo. | Lo del visitante, más gestionar su cuenta y lo suyo: sus datos, su foto de perfil, sus portfolios, colecciones y fotos. |
| **Administrador** | El usuario especial `admin`. Solo hay uno y no tiene página de fotógrafo. | Gestionar lo de cualquier fotógrafo, dar de alta fotógrafos, configurar la aplicación en su primer uso y, en «Administración», activar el modo mantenimiento y elegir qué recursos se publican. |

En las tablas, **dueño** es el fotógrafo al que pertenece lo que se modifica. Donde dice "dueño o
administrador", cualquier otro usuario con sesión recibe un rechazo por falta de permiso, y un visitante,
por falta de sesión. En la web, además, los botones correspondientes no se le muestran.

## Restricciones comunes

Se aplican a varios casos de uso y no se repiten en cada uno:

- **Nombres que acaban en la dirección.** El nombre informal de un fotógrafo y el nombre de un portfolio o
  de una colección se convierten en su dirección web y en el nombre de su carpeta (minúsculas, sin tildes,
  espacios como guiones, "ñ" como "ny"). Por eso se rechaza un nombre que, una vez convertido, coincida
  con otro del mismo nivel ("Ciudad de noche" y "ciudad-de noche" son el mismo), que contenga `/` o `\`, o
  que empiece por punto.
- **Visibilidad.** Cada portfolio y cada colección está en uno de tres estados: **visible** (lo ve
  cualquiera), **bloqueado** o **oculto**. Su dueño y el administrador lo ven y entran siempre. Para
  cualquier otro, lo **oculto** no existe: no aparece en ningún listado ni total, y su dirección y las de sus
  fotos responden "no encontrado". Lo **bloqueado** sí aparece en los listados y cuenta en los totales, con
  su nombre y un candado, pero sin portada y sin poder entrar: su página muestra "Acceso restringido" y sus
  fotos no se sirven. Lo que se decide para un portfolio vale para todas sus colecciones (manda el estado más
  restrictivo).
- **Confirmación al eliminar con contenido.** Eliminar algo que contiene otros elementos pide confirmación
  expresa antes de borrarlo todo.
- **Carpetas en uso.** Renombrar o eliminar un fotógrafo, un portfolio, una colección o una foto se rechaza,
  sin cambiar nada, si otro programa tiene abierta su carpeta en el servidor (por ejemplo, el explorador de
  archivos de Windows).
- **Primer uso.** Hasta que el administrador completa el primer uso (CU-32), cualquier dirección lleva a
  la pantalla de bienvenida y no se puede usar nada más.
- **Modo mantenimiento.** Mientras el administrador lo tiene activado (CU-44), nadie más puede usar la
  aplicación, tenga o no la sesión iniciada: cualquier página muestra solo el aviso "Se están realizando
  labores de mantenimiento. Sentimos las molestias." y no se puede iniciar sesión. Ninguno de los casos de
  uso de este documento está disponible entonces, salvo para el administrador.

## Consulta del catálogo

| Id | Caso de uso | Descripción | Quién | Restricciones |
|---|---|---|---|---|
| CU-01 | Ver la lista de fotógrafos | Portada con una tarjeta por fotógrafo: nombre, descripción (recortada a 70 caracteres) y número de portfolios y colecciones. La tarjeta del fotógrafo con la sesión iniciada aparece resaltada y marcada con "Tú" (a la derecha del nombre) y, en la fila de los totales, a la derecha, con los iconos de compartir (CU-40), editar y eliminar, que también ve el administrador en todas. | Todos | Los totales solo cuentan lo que existe para quien mira (no lo oculto). |
| CU-02 | Ver los portfolios de un fotógrafo | Página del fotógrafo con sus datos y una tarjeta por portfolio: su nombre sobre la portada, muy tenue, y debajo la descripción (en una línea, lo que quepa; si no cabe, termina en puntos suspensivos y "Ver más", a la derecha, la abre entera en una ventana con la etiqueta "Portfolio", su nombre y "Cerrar") y el número de colecciones. Es una página de consulta: las tarjetas no llevan opciones de mantenimiento; su dueño (o el administrador) tiene, bajo la cabecera, "Gestionar portfolios" (una llave inglesa justo a la derecha de la etiqueta "Portfolios", que ven todos; "+ Nuevo portfolio" está dentro de "Gestionar portfolios"), que no ve nadie más. | Todos | Los portfolios ocultos solo los ven el dueño y el administrador, marcados como "Oculto". Los bloqueados los ven todos con su candado ("Bloqueado"), pero para los demás la tarjeta no lleva a ninguna parte. |
| CU-03 | Ver las colecciones de un portfolio | Página del portfolio con una tarjeta por colección: portada y nombre. Es una página de consulta: las tarjetas no llevan opciones de mantenimiento; bajo la cabecera, la etiqueta "Colecciones", que ven todos, y a su derecha, solo para su dueño (o el administrador), la llave inglesa de "Gestionar colecciones" (dentro está "+ Nueva colección"). Bajo su nombre, la descripción del portfolio en dos líneas como máximo: si no cabe, termina en puntos suspensivos y "Ver más", a la derecha, la abre entera en una ventana con la etiqueta "Portfolio", su nombre y "Cerrar". | Todos | Si el portfolio está oculto, solo el dueño y el administrador; si está bloqueado, los demás ven "Acceso restringido". Las colecciones, igual, marcadas como "Oculta" o "Bloqueada". |
| CU-04 | Ver las fotos de una colección | Página de la colección con la cuadrícula de sus fotos, cada una con su título centrado debajo (nada si no lo tiene; si no cabe en una línea, termina en puntos suspensivos y "Ver más" lo abre entero en una ventana). Bajo su nombre, la descripción de la colección en dos líneas como máximo: si no cabe, termina en puntos suspensivos y "Ver más", a la derecha, la abre entera en una ventana con la etiqueta "Colección", su nombre y "Cerrar". | Todos | Si la colección o su portfolio están ocultos, solo el dueño y el administrador; si están bloqueados, los demás ven "Acceso restringido". |
| CU-05 | Ver una foto a tamaño grande | Visor a pantalla completa sobre la colección. Se pasa de foto con las flechas y se cierra con Escape. | Todos | Las mismas que CU-04. |
| CU-37 | Ampliar una foto en el visor | Zoom con la rueda, pellizcando, con doble clic o doble toque, con `+`/`−`/`0` o con los controles de abajo a la derecha, desde su tamaño encajado hasta su tamaño real. Ampliada, se mueve arrastrando, con las flechas o con un minimapa que marca en rojo la zona visible, y se muestran los datos de la toma (cámara, ISO, apertura y distancia focal). Los controles se ocultan solos a los 2,5 segundos sin mover el ratón. | Todos | Las mismas que CU-04. Los datos de la toma solo aparecen si la foto los tenía al subirla (las subidas antes de la 2.4.0 no los tienen); nunca se muestra la ubicación. |
| CU-38 | Ver las fotos con marco o sin él | "Sin marco" o uno de los tres grosores de marco (fino, medio y grueso) en la franja superior de la página de una colección: un borde del color opuesto al fondo y del grosor elegido alrededor de cada foto, también en el visor. La elección se recuerda en ese navegador. | Todos | Solo en la página de una colección. |
| CU-06 | Cambiar entre tema claro y oscuro | Selector en la franja superior. La elección se recuerda en ese navegador. | Todos | Ninguna. |
| CU-39 | Ver una página en su vista limpia | Añadiendo `?limpia=true` a la dirección de un fotógrafo, un portfolio o una colección, la página se muestra sin la aplicación alrededor (sin franja superior ni "Volver") y como la vería cualquiera que no sea su autor, aunque la abra él: con sus totales y sus secciones, pero sin compartir, editar, eliminar ni gestionar, sin las marcas de oculto y sin lo oculto; lo bloqueado se ve con el candado y sin poder entrar. Lo que se abre desde ella (sus portfolios, sus colecciones) también se ve en su vista limpia, y "Volver" solo aparece para regresar a una página de lo compartido. Al volver atrás se respeta cómo se vio cada página. | Todos | Solo en las páginas de fotógrafo, portfolio y colección. Se llega con el enlace de CU-40 o escribiéndolo; la navegación solo lo conserva al entrar desde una vista limpia. |
| CU-40 | Compartir una página | Icono de la página de un fotógrafo, un portfolio o una colección, solo para su dueño o el administrador, bajo la descripción, a la derecha, junto a los iconos de editar y eliminar (en la misma fila, a la izquierda, lo que contiene): muestra el enlace de esa página en su vista limpia (CU-39) con un botón para copiarlo. Al pegarlo en WhatsApp, Facebook o LinkedIn sale con su título, su descripción y su portada. | Todos | La vista previa al compartir solo funciona con lo visible y si la web es accesible desde Internet en la dirección configurada. |
| CU-41 | Consultar "Acerca de" y el manual del fotógrafo | Botón "?" de la franja superior: versión de la aplicación y de la base de datos con sus fechas, autor y colaboradores, y desde ahí el manual del fotógrafo en un diálogo. | Todos | Ninguna. |
| CU-42 | Leer los recursos | "Recursos", en la franja superior: una lista numerada de tutoriales sobre fotografía (título y descripción); cada uno se abre en su propia página ("← Recursos" vuelve a la lista). | Todos | Solo aparecen los recursos publicados, los mismos para todos, también para el administrador (CU-45). La dirección de uno no publicado responde "Recurso no encontrado.", salvo al administrador. |

## Cuenta y sesión

| Id | Caso de uso | Descripción | Quién | Restricciones |
|---|---|---|---|---|
| CU-07 | Registrarse como fotógrafo | Formulario con los datos de acceso (usuario, correo y contraseña) y los del fotógrafo (nombre informal, nombre, apellidos, descripción y, si quiere, foto de perfil). Crea la cuenta y su página, y deja la sesión iniciada. | Visitante | Usuario, correo, contraseña, nombre informal, nombre y primer apellido son obligatorios. Usuario de 3 a 30 caracteres (letras sin tildes, números, `.`, `_`, `-`; empieza por letra o número) y no repetido. Correo con formato válido y no repetido. Contraseña de 8 caracteres o más. El nombre informal no puede coincidir con el de otro fotógrafo ni ser una dirección reservada (`admin`, `api`, `configuracion`, `gestion`, `perfil`, `photos`, `recuperar-contrasenya`, `registro`, `robots.txt`, `sitemap.xml`). |
| CU-08 | Iniciar sesión | Con el nombre de usuario o el correo, y la contraseña. La sesión dura 30 días en ese navegador. | Visitante | Credenciales correctas. El aviso es el mismo si el usuario no existe que si la contraseña no coincide. |
| CU-36 | Recuperar la contraseña | "¿Has olvidado tu contraseña?" en el diálogo de inicio de sesión: con el correo de la cuenta, la aplicación envía a ese correo un enlace para elegir una contraseña nueva (escrita dos veces). Al cambiarla, cierra sus demás sesiones y deja la sesión iniciada. | Visitante | La respuesta al pedir el enlace es la misma exista o no una cuenta con ese correo. El enlace caduca en una hora, solo sirve una vez y pedir otro anula el anterior; no se envía más de uno por minuto. Contraseña nueva de 8 caracteres o más. Solo para cuentas con correo (el administrador no tiene). Para que el correo llegue, la instalación debe tener configurado un servidor de correo. |
| CU-09 | Cerrar sesión | Opción "Salir" del menú del usuario. Vuelve a la portada. | Fotógrafo, administrador | Tener la sesión iniciada. |
| CU-10 | Ver "Mi perfil" | Sus datos de cuenta y, si es fotógrafo, sus datos personales, su firma y sus totales, con enlaces a "Editar cuenta", a su página y a editar sus datos. | Fotógrafo, administrador | Tener la sesión iniciada; sin ella, lleva a la portada. |
| CU-11 | Editar la cuenta | En "Editar cuenta", desde "Mi perfil": el nombre de usuario, la contraseña (desplegando "Cambiar contraseña": la actual y la nueva, escrita dos veces) y el tema preferido (sin preferencia, claro u oscuro; se aplica al iniciar sesión en cualquier navegador). Todo se guarda a la vez con un único "Guardar cambios": o se guarda todo o nada. Cambiar la contraseña cierra sus demás sesiones. | Fotógrafo, administrador | Tener la sesión iniciada. El nombre de usuario, con las mismas reglas que en el registro (CU-07); el del administrador no se puede cambiar. Contraseña actual correcta y nueva de 8 caracteres o más y distinta de la actual. |

## Datos del fotógrafo

| Id | Caso de uso | Descripción | Quién | Restricciones |
|---|---|---|---|---|
| CU-12 | Editar los datos de un fotógrafo | Nombre informal, nombre, apellidos, correo y descripción. Si cambia el nombre informal, cambian con él su dirección, su carpeta de fotos y su firma. | Dueño o administrador | Las mismas de formato y duplicados que en el registro (CU-07). La contraseña ya no se cambia aquí, sino en "Editar cuenta" (CU-11). |
| CU-13 | Poner o cambiar la foto de perfil | Desde un archivo o desde la cámara; se encuadra dentro de un círculo (mover y ampliar hasta ×4) y se guarda recortada. | Dueño o administrador | La cámara solo funciona en una conexión segura (https o `localhost`). La imagen recortada no puede pasar de 2 MB. |
| CU-14 | Quitar la foto de perfil | Vuelve a mostrarse el círculo con las iniciales. | Dueño o administrador | Ninguna más. |
| CU-15 | Eliminar un fotógrafo | Borra su cuenta, sus portfolios, colecciones y fotos, su carpeta y su firma. | Dueño o administrador | Si tiene portfolios, pide confirmación. No se puede deshacer. |

## Portfolios

| Id | Caso de uso | Descripción | Quién | Restricciones |
|---|---|---|---|---|
| CU-16 | Añadir un portfolio | Con "+ Nuevo portfolio" en "Gestionar portfolios" (al crearlo o cancelar se vuelve allí). Nombre y descripción opcional. Se añade al final de los del fotógrafo y nace visible. | Dueño o administrador | Nombre obligatorio y distinto del de sus otros portfolios (ver "Nombres que acaban en la dirección"). Descripción de 200 caracteres como máximo. |
| CU-17 | Editar un portfolio | Cambiar el nombre y la descripción, con "Editar" en "Gestionar portfolios" (al guardar o cancelar se vuelve allí) o en la cabecera de su página. Si cambia el nombre, cambian su dirección y su carpeta. | Dueño o administrador | Las mismas que al añadirlo. |
| CU-18 | Eliminar un portfolio | Lo borra con sus colecciones, sus fotos y su carpeta, con "Eliminar" en "Gestionar portfolios" (desaparece de la lista) o en la cabecera de su página. | Dueño o administrador | Si tiene colecciones, pide confirmación. No se puede deshacer. |
| CU-19 | Ordenar los portfolios | En "Gestionar portfolios", arrastrando cada tarjeta a su sitio. Se guarda al soltar. | Dueño o administrador | Hacen falta al menos dos portfolios. No funciona en pantallas táctiles. Si entretanto se ha creado o eliminado un portfolio, el orden se rechaza y vuelve al anterior. |
| CU-20 | Cambiar la visibilidad de un portfolio | En "Gestionar portfolios", con el selector de tres iconos de su tarjeta: ojo (visible), candado (bloqueado) u ojo tachado (oculto). | Dueño o administrador | Bloquearlo u ocultarlo bloquea u oculta también todas sus colecciones y fotos, aunque estén marcadas como visibles. |

## Colecciones

| Id | Caso de uso | Descripción | Quién | Restricciones |
|---|---|---|---|---|
| CU-21 | Añadir una colección | Con "+ Nueva colección" en "Gestionar colecciones" (al crearla o cancelar se vuelve allí). Nombre y descripción opcional. Se añade al final de las del portfolio y nace visible. | Dueño o administrador | Nombre obligatorio y distinto del de las otras colecciones del portfolio. Descripción de 200 caracteres como máximo. |
| CU-22 | Editar una colección | Cambiar nombre y descripción, con "Editar" en "Gestionar colecciones" o en la cabecera de su página (desde allí, al guardar o cancelar se vuelve a "Gestionar colecciones"). Si cambia el nombre, cambian su dirección y su carpeta. | Dueño o administrador | Las mismas que al añadirla. |
| CU-23 | Eliminar una colección | La borra con sus fotos y su carpeta, con "Eliminar" en "Gestionar colecciones" o en la cabecera de su página (allí desaparece de la lista; si daba su portada al portfolio, deja de estar elegida). | Dueño o administrador | Si tiene fotos, pide confirmación. No se puede deshacer. |
| CU-24 | Ordenar las colecciones | En "Gestionar colecciones", arrastrando cada tarjeta a su sitio. Se guarda al soltar. | Dueño o administrador | Como en CU-19: al menos dos colecciones, sin pantallas táctiles, y se rechaza si la lista ha cambiado entretanto. |
| CU-25 | Elegir la portada del portfolio | En "Gestionar colecciones", con la estrella de una colección: su portada pasa a ser la del portfolio. Pulsar la elegida la quita. | Dueño o administrador | Tiene que ser una colección de ese portfolio. Sin ninguna elegida, la portada es la de la primera colección. Si la elegida no es visible para quien mira, ve la de la primera colección visible. |
| CU-26 | Cambiar la visibilidad de una colección | En "Gestionar colecciones", con el selector de tres iconos de su tarjeta, como en CU-20. | Dueño o administrador | Una colección visible sigue bloqueada u oculta si lo está su portfolio. |

## Fotos de una colección

Todo se hace en "Gestionar fotos", desde la página de la colección (la llave inglesa a la derecha de la etiqueta "Fotos", bajo la cabecera).

| Id | Caso de uso | Descripción | Quién | Restricciones |
|---|---|---|---|---|
| CU-27 | Añadir fotos | Arrastrándolas a la zona de subida o eligiéndolas en el equipo, varias a la vez. Se suben de una en una, en ese orden, y se añaden al final, convertidas a AVIF (hasta 3840 px de lado largo; la original no se conserva) con su nombre y la extensión `.avif`. Las que se rechazan quedan en una lista con el motivo; si se suben todas, un aviso lo confirma. | Dueño o administrador | Solo JPEG, PNG o WebP (se comprueba el contenido, no la extensión). Máximo 25 MB por foto. No puede haber ya en la colección una foto con el mismo nombre una vez convertido ("Playa.jpg" y "Playa.png" dan los dos "Playa.avif"). |
| CU-28 | Poner título a una foto | En el cuadro de texto bajo la foto. Se guarda al salir del cuadro o con Intro; Escape lo deshace. | Dueño o administrador | Máximo 30 caracteres; el cuadro crece para que se vea entero y, debajo, muestra los caracteres escritos (p. ej. "12/30"). Vacío equivale a "Sin título". |
| CU-29 | Elegir la foto de portada | Con la estrella de una foto. Pulsar la elegida la quita. | Dueño o administrador | Tiene que ser una foto de esa colección. Sin ninguna elegida, la portada es la primera foto. |
| CU-30 | Ordenar las fotos | Arrastrando cada foto a su sitio. Se guarda al soltar; Escape cancela. | Dueño o administrador | No funciona en pantallas táctiles. No se puede ordenar mientras se sube o se elimina una foto, ni mientras se escribe un título. |
| CU-31 | Eliminar una foto | Borra la foto y su fichero, tras confirmarlo. | Dueño o administrador | No se puede deshacer. Si era la portada, pasa a serlo la primera. |

## Administración

| Id | Caso de uso | Descripción | Quién | Restricciones |
|---|---|---|---|---|
| CU-32 | Completar el primer uso | Pantalla de bienvenida de una instalación nueva: pide las credenciales del administrador (`admin` / `admin` de inicio) y ofrece cambiar la contraseña. Al terminar, deja su sesión iniciada. | Administrador | Solo una vez: después ya no está disponible. La contraseña nueva, si se indica, de 8 caracteres o más. |
| CU-33 | Cambiar la contraseña del administrador | Pide la contraseña actual y la nueva. Se llega con "Cambiar la contraseña del administrador" en «Administración» (CU-43) o por su dirección, `/admin/contrasenya`. También se puede cambiar en "Editar cuenta" (CU-11). | Administrador | Contraseña actual correcta y nueva de 8 caracteres o más y distinta de la actual. |
| CU-34 | Dar de alta un fotógrafo | El mismo formulario que el registro, sin elegir el nombre de usuario: lo calcula la aplicación (inicial del nombre más las tres primeras letras del primer apellido, con un número si se repite). Se llega con "Dar de alta un fotógrafo" en «Administración» (CU-43) o por su dirección, `/admin/fotografos/nuevo`. | Administrador | Nombre informal, nombre y primer apellido obligatorios; correo y contraseña opcionales. Las mismas reglas de formato y duplicados que CU-07. |
| CU-35 | Gestionar lo de cualquier fotógrafo | El administrador puede hacer los casos CU-12 a CU-31 sobre cualquier fotógrafo, y ve y entra en todo lo bloqueado u oculto. | Administrador | Ninguna más que las de cada caso. |
| CU-43 | Abrir «Administración» | Opción "Administración" del menú del usuario (o la dirección `/admin`): reúne el modo mantenimiento (CU-44), los recursos publicados (CU-45) y los enlaces "Dar de alta un fotógrafo" (CU-34) y "Cambiar la contraseña del administrador" (CU-33). | Administrador | Sesión del administrador. Sin sesión, `/admin` lleva a la entrada del administrador (CU-46); con la sesión de otro usuario, a la portada. |
| CU-44 | Activar o desactivar el modo mantenimiento | En «Administración», "Activar el modo mantenimiento" (pide confirmación: "¿Activar el modo mantenimiento?", "Sí, activar") o "Desactivar el modo mantenimiento" (sin confirmación). La página muestra el estado ("activado" o "desactivado") y el aviso que verán los demás. Mientras está activado, nadie más puede usar la aplicación (ver "Modo mantenimiento" en las restricciones comunes), los buscadores reciben la indicación de volver más tarde y el administrador ve la web con normalidad, con la marca "En mantenimiento" en la franja superior, que lleva a «Administración». Al desactivarlo, quien tenía el aviso en pantalla vuelve a ver la aplicación en menos de un minuto, sin hacer nada. | Administrador | Ninguna más. |
| CU-45 | Elegir qué recursos se publican | En «Administración», la lista completa de recursos, numerada, cada uno con su título, un interruptor y su estado ("Visible" u "Oculto"). El interruptor lo publica o lo retira en ese momento; "Ver" abre el recurso, aunque esté oculto (con la marca "Oculto"), para revisarlo antes de publicarlo. | Administrador | Un recurso que el administrador no ha cambiado nunca tiene la visibilidad con la que viene en la versión instalada. Los recursos no se crean desde la web: llegan con cada versión. |
| CU-46 | Entrar como administrador con el modo mantenimiento activado | Escribiendo la dirección `/admin` (o la de otra página del administrador): sin sesión, lleva a "Acceso del administrador" (`/admin/entrar`), la única página que se muestra en mantenimiento, que abre "Iniciar sesión" y, al entrar, lleva a la página pedida o a «Administración». | Administrador | No tiene enlace en la web. En mantenimiento, cualquier otro usuario que intente iniciar sesión se queda sin ella; si ya tiene una sesión iniciada, la página le indica que es solo para el administrador. |

## Fuera de alcance

No son casos de uso de la web, aunque existen o están previstos:

- **Tareas de mantenimiento por línea de comandos**, para quien administra la instalación: cargar un
  catálogo completo desde un fichero JSON, renombrar un fotógrafo, un portfolio o una colección, y convertir
  a AVIF las fotos guardadas en su formato original.
- **Posicionamiento en buscadores.** La aplicación da a cada página su título, su descripción, su vista
  previa al compartir y sus datos estructurados, y genera `robots.txt` y `sitemap.xml` (solo con lo
  visible), pero no es algo que el usuario haga: ocurre solo.
- **Etiquetas.** Las colecciones pueden tener etiquetas (se cargan con la importación desde JSON) y la API
  permite filtrar por ellas, pero la web no las muestra ni permite editarlas.
- **Ordenar en pantallas táctiles.** El arrastre no funciona en móviles ni tabletas.
