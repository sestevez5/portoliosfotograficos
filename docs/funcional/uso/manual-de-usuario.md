# Manual de usuario

Cómo se hace, paso a paso, cada gestión de la aplicación: para quien visita el catálogo, para el fotógrafo que mantiene sus portfolios, colecciones y fotos, y para el administrador.

Corresponde a la versión 2.12.0 de la aplicación, a 1 de enero de 2027. Las capturas de pantalla están hechas con datos inventados.

## Quién puede hacer qué

| Usuario | Quién es | Qué puede hacer |
|---|---|---|
| **Visitante** | Cualquiera que entra sin iniciar sesión. | Ver el catálogo (lo que no esté oculto ni bloqueado), leer los recursos publicados, cambiar el tema, registrarse, iniciar sesión y recuperar su contraseña. |
| **Fotógrafo** | Quien se ha registrado (o ha dado de alta el administrador) y ha iniciado sesión. | Lo mismo que el visitante y, además, mantener lo suyo: sus datos, su foto de perfil, sus portfolios, sus colecciones y sus fotos. Ve y entra también en lo que él mismo ha ocultado o bloqueado. |
| **Administrador** | El usuario `admin`, gestor de la aplicación. No tiene página de fotógrafo. | Todo lo que puede hacer un fotógrafo, pero sobre cualquier fotógrafo; además, dar de alta fotógrafos, cambiar su propia contraseña y, en «Administración», activar el modo mantenimiento y elegir qué recursos se publican. Ve y entra en todo, también en lo oculto o bloqueado. |

Los botones de mantenimiento ("Editar", "Eliminar", "Gestionar portfolios", "+ Nuevo portfolio", etc.) solo aparecen a quien puede usarlos. Si alguien escribe a mano la dirección de una página de mantenimiento sin tener permiso, la aplicación le devuelve a la portada.

## La pantalla

En la franja superior de todas las páginas están:

- A la izquierda, "Portfolios fotográficos.", que lleva siempre a la portada.
- A la derecha, "Recursos" (los tutoriales sobre fotografía), el selector de tema ("Oscuro" / "Claro"), en la página de una colección el del marco de las fotos ("Sin marco" y los tres grosores); según haya sesión o no, "Iniciar sesión" o el menú del usuario (su foto o sus iniciales, su nombre y una flecha), y, al final, el botón "?" ("Acerca de"). Con el modo mantenimiento activado, el administrador ve además, delante de todo ello, la marca "En mantenimiento", que lleva a «Administración».

En las páginas de un fotógrafo, de sus portfolios y de sus colecciones aparece además, bajo la franja, la firma del fotógrafo (su logo); pulsarla lleva a su página.

Cada nombre (de fotógrafo, de portfolio o de colección) forma parte de la dirección de su página, escrito en minúsculas, sin tildes y con guiones en lugar de espacios: "Montaña" se convierte en `montanya` y "Proyectos personales" en `proyectos-personales`. Si se escribe una dirección con mayúsculas, tildes o espacios, la aplicación la corrige sola.

## Ver el catálogo

### Cómo recorrer fotógrafos, portfolios y colecciones

1. Entra en la portada. Verás el título "Fotógrafos" y una tarjeta por fotógrafo, con su nombre, su descripción y cuántos portfolios y colecciones tiene. Si has iniciado sesión como fotógrafo, tu tarjeta está resaltada, lleva la marca "Tú" a la derecha de tu nombre y, en la fila del número de portfolios y colecciones, a la derecha, los iconos para compartir tu página, editar tus datos y eliminarte.
2. Pulsa la tarjeta de un fotógrafo. Su página (con su nombre como título) muestra una tarjeta por portfolio: un recuadro con su nombre sobre su foto de portada, muy tenue, de fondo, y, debajo, su descripción en una línea (si no cabe entera, termina en puntos suspensivos: pulsa "Ver más", a la derecha, para leerla entera en una ventana, que se cierra con "Cerrar") y su número de colecciones. La portada es la de la colección marcada con la estrella en "Gestionar colecciones" (o, si no hay ninguna marcada, la de la primera colección).
3. Pulsa un portfolio. Su página ("Portfolio: …") muestra, bajo el nombre, su descripción en dos líneas como máximo (si no cabe, termina en puntos suspensivos: pulsa "Ver más", a la derecha, para leerla entera en una ventana, que se cierra con "Cerrar") y sus colecciones, cada una con su portada (o "Sin fotos") y su nombre.
4. Pulsa una colección. Su página ("Colección: "…"") muestra su descripción igual que la del portfolio (dos líneas y "Ver más") y todas sus fotos en una cuadrícula, cada una con su título debajo (si no lo tiene, no aparece nada; si es demasiado largo para la línea, "Ver más" lo muestra entero).
5. Para volver atrás usa el enlace de la parte superior, a la izquierda de la firma del fotógrafo: "← Volver a la lista de fotógrafos", "← Volver a la lista de portfolios de \"(nombre del fotógrafo)\"" o "← Volver al portfolio \"(su nombre)\"".

![La portada, con una tarjeta por fotógrafo](imagenes/manual-de-usuario/portada.webp)

![La página de un fotógrafo: su firma arriba a la derecha y una tarjeta por portfolio; el que aún no tiene fotos muestra "Sin fotos"](imagenes/manual-de-usuario/fotografo.webp)

![La página de un portfolio, con sus colecciones](imagenes/manual-de-usuario/portfolio.webp)

![La página de una colección, con sus fotos](imagenes/manual-de-usuario/coleccion.webp)

Si una dirección no corresponde a nada (o a algo que está oculto para ti), verás "Fotógrafo no encontrado", "Portfolio no encontrado" o "Colección no encontrada", con un enlace para volver.

Un portfolio o una colección **bloqueados** aparecen en su lista con su nombre y un candado ("Bloqueado" o "Bloqueada"), pero sin portada y sin poder entrar: la tarjeta no se puede pulsar y, si escribes su dirección, verás "Acceso restringido". Su fotógrafo y el administrador sí entran.

### Cómo enseñar una página sin la aplicación (vista limpia)

Para mostrar a alguien un fotógrafo, un portfolio o una colección como si no formara parte de la aplicación, añade `?limpia=true` al final de su dirección, por ejemplo `/ana-ruiz?limpia=true`, `/ana-ruiz/viajes?limpia=true` o `/ana-ruiz/viajes/montanya?limpia=true`.

1. Escribe la dirección con `?limpia=true` en el navegador.
2. La página se ve sin la franja superior, con la firma del fotógrafo sin enlace y sin "Volver", y como la vería cualquiera que no sea su autor, aunque la abras tú: con el número de portfolios, colecciones o fotos y sus secciones, pero sin los iconos de compartir, editar, eliminar ni gestionar, sin las marcas de oculto y sin lo oculto (lo bloqueado se ve con el candado, sin poder entrar). Lo mismo al entrar desde ella en sus portfolios o colecciones: se sigue viendo como un visitante, y "Volver" solo lleva de vuelta a las páginas de lo compartido.
3. Si desde ahí abres un portfolio o una colección, la nueva página se ve normal, con toda la aplicación: `?limpia=true` solo lo pone quien escribe la dirección, nunca la navegación.
4. Al volver ("← Volver a la lista de portfolios de…", "← Volver al portfolio…" o la firma del fotógrafo), la página a la que vuelves se ve como la viste: si la abriste con `?limpia=true`, vuelve a verse limpia.

En cualquier otra página (la portada, los formularios…), `?limpia=true` no cambia nada.

### Cómo compartir una página

1. En la página de un fotógrafo, de un portfolio o de una colección, pulsa el icono de compartir (tres puntos unidos): solo aparece si la página es tuya (o eres el administrador), en la fila de debajo de la descripción (que empieza, a la izquierda, con lo que contiene: portfolios, colecciones o fotos), a la derecha, junto a los iconos de editar y eliminar.
2. Se abre "Comparte este enlace si quieres compartir esta página", con el enlace de la página en su vista limpia (termina en `?limpia=true`): quien lo abra verá la página sin la aplicación.
3. Pulsa el icono de copiar, a la derecha del enlace. Aparece "Enlace copiado." y ya puedes pegarlo donde quieras. Si el navegador no permite copiarlo, el enlace queda seleccionado para que lo copies a mano.
4. Pulsa "Cerrar" (o la tecla Escape).

Al pegar el enlace en WhatsApp, Facebook, LinkedIn u otras redes, aparece con el título, la descripción y la foto de portada de la página (salvo que esté bloqueada u oculta). En la vista limpia el icono de compartir no aparece.


### Cómo ver las fotos a pantalla completa

1. En la página de una colección, pulsa cualquier foto. Se abre el visor con la foto en grande y, si la tiene, su título debajo.
2. Pasa a la foto siguiente o a la anterior con las flechas laterales "›" y "‹" o con las teclas flecha derecha y flecha izquierda. Al llegar a la última se vuelve a la primera, y al revés.
3. Cierra el visor con "×", con la tecla Escape o pulsando fuera de la foto.

![El visor: la foto en grande con su título, las flechas para pasar de foto y "×" para cerrar](imagenes/manual-de-usuario/visor.webp)

### Cómo ampliar una foto y moverte por ella (zoom)

En el visor puedes ampliar la foto para ver sus detalles:

- **Ampliar o reducir**: gira la rueda del ratón sobre la foto (se amplía hacia donde está el puntero), pellizca en una pantalla táctil, pulsa las teclas "+" y "−" o usa los botones "+" y "−" de abajo a la derecha. El porcentaje entre ellos indica cuánto está ampliada. Como máximo se ve a su tamaño real.
- **Doble clic o doble toque** sobre un punto: la amplía al máximo en ese punto; otro doble clic la vuelve a encajar.
- **Moverte por la foto**: arrástrala, usa las teclas flecha o pulsa en el minimapa (la foto en pequeño que aparece abajo a la derecha, con un rectángulo rojo que marca la zona que estás viendo). También puedes arrastrar sobre él.
- **Ver la foto entera**: el botón "⤢", la tecla 0 o la tecla Escape (con la foto entera, Escape cierra el visor).

Mientras la foto está ampliada, las teclas flecha la mueven en lugar de pasar de foto. Al pasar a otra foto se muestra entera. Los controles del zoom se ocultan solos a los pocos segundos y reaparecen al mover el ratón o tocar la pantalla.

![El visor con la foto ampliada: abajo a la derecha, el minimapa con el rectángulo rojo de la zona que se ve y los botones "−", "+" y "⤢" con el porcentaje](imagenes/manual-de-usuario/visor-zoom.webp)

### Cómo ver los datos de la toma (cámara, ISO, apertura y distancia focal)

1. En el visor, amplía la foto (ver el apartado anterior).
2. Abajo a la derecha aparece el minimapa y, a su izquierda, los datos de la toma que guardó la cámara: la cámara, el ISO, la apertura y la distancia focal.

Solo se muestran los que tenga la foto: las que se subieron antes de que la aplicación guardara estos datos, o las que no los traían, no muestran ninguno. Nunca se muestra dónde se tomó la foto. Como los controles del zoom, se ocultan solos a los pocos segundos.

![Los datos de la toma en el visor (cámara, ISO, apertura y distancia focal), a la izquierda del minimapa y los controles del zoom](imagenes/manual-de-usuario/datos-toma.webp)

### Cómo ver las fotos con marco o sin él

1. En la página de una colección, en la franja superior, pulsa "Sin marco" o uno de los tres rectángulos que tiene a su derecha: el marco fino, el medio y el grueso (cada uno dibujado con el borde de ese grosor; al pasar el ratón por encima se ve su nombre). Este selector solo aparece en las páginas de las colecciones.
2. Con marco, cada foto lleva un borde del grosor elegido y del color opuesto al fondo: blanco con el tema oscuro y negro con el claro. Se aplica a las miniaturas de la colección y al visor a pantalla completa.

El navegador recuerda la elección para las siguientes visitas, en todas las colecciones.

![La página de una colección con marco elegido en la franja superior: cada foto lleva un borde blanco](imagenes/manual-de-usuario/coleccion-con-marco.webp)

### Cómo cambiar entre el tema oscuro y el claro

1. En la franja superior, pulsa "Oscuro" o "Claro".
2. La página cambia en el momento. El navegador recuerda la elección para las siguientes visitas.

![El selector de tema de la franja superior, con "Claro" elegido](imagenes/manual-de-usuario/selector-tema.webp)

![La página de un portfolio con el tema claro](imagenes/manual-de-usuario/tema-claro.webp)

Si has iniciado sesión y tienes un tema preferido en tu cuenta (ver "Cómo editar tu cuenta"), ese tema se aplica cada vez que inicias sesión, aunque antes hubieras elegido el otro en la franja superior.

### Cómo leer los recursos

"Recursos" reúne tutoriales sobre fotografía (la nitidez y la profundidad de campo, los modelos de color…).

1. En la franja superior, pulsa "Recursos". Se abre la lista de recursos, numerados, cada uno con su título y una descripción breve.
2. Pulsa el que quieras leer. Se abre en su propia página.
3. Pulsa "← Recursos", arriba, para volver a la lista.

La lista solo muestra los recursos que ha publicado el administrador, y es la misma para todos, con o sin sesión. Si alguien escribe la dirección de un recurso que no está publicado, ve "Recurso no encontrado.".

### Si la aplicación está en mantenimiento

Mientras el administrador hace labores de mantenimiento, cualquier página muestra solo el aviso "Se están realizando labores de mantenimiento. Sentimos las molestias.", tanto si has iniciado sesión como si no, y no se puede iniciar sesión. No hace falta hacer nada: la página lo comprueba cada minuto y, cuando termina el mantenimiento, se recarga sola y vuelve a mostrar la aplicación.

## Cuenta y sesión

### Cómo registrarse como fotógrafo

1. Pulsa "Iniciar sesión" en la franja superior y, en el diálogo, "¿No tienes cuenta? Regístrate".
2. Se abre "Crear cuenta". Los campos obligatorios llevan un asterisco.
3. En "Datos de acceso", escribe tu "Usuario": de 3 a 30 caracteres, con letras sin tildes, números, ".", "_" o "-". Con él (o con tu correo) iniciarás sesión.
4. En "Datos de fotógrafo", si quieres, añade tu "Foto de perfil" (ver "Cómo poner o cambiar la foto de perfil").
5. Rellena "Nombre informal" (cómo se te conoce, p. ej. "Ana Ruiz": es el texto de tu firma y de tu dirección en la web), "Nombre" y "Primer apellido". "Segundo apellido" y "Descripción" son opcionales.
6. Escribe tu "Correo electrónico" y una "Contraseña" de al menos 8 caracteres, y repítela en "Repetir contraseña".
7. Pulsa "Crear cuenta". Si todo es correcto, la sesión queda iniciada y la aplicación te lleva a tu página de fotógrafo.

![El formulario "Crear cuenta", con los datos de acceso y los de fotógrafo](imagenes/manual-de-usuario/registro.webp)

El registro se rechaza, con el aviso "No se ha podido crear la cuenta", si el usuario o el correo ya los usa otra persona, si el correo no tiene un formato válido, si la contraseña es demasiado corta, o si el nombre informal coincide con el de otro fotógrafo o con una dirección reservada de la aplicación (`admin`, `api`, `configuracion`, `gestion`, `perfil`, `photos`, `recuperar-contrasenya`, `registro`, `robots.txt` o `sitemap.xml`).

### Cómo iniciar sesión

1. Pulsa "Iniciar sesión" en la franja superior.
2. Escribe tu "Usuario o correo" y tu "Contraseña".
3. Pulsa "Entrar". El diálogo se cierra y, en la franja superior, aparece tu nombre en lugar de "Iniciar sesión".

![El diálogo "Iniciar sesión"](imagenes/manual-de-usuario/iniciar-sesion.webp)

Si el usuario o la contraseña no son correctos, el diálogo muestra "El usuario o la contraseña no son correctos." (el mismo mensaje en todos los casos, para no revelar cuál falla). "Cancelar" cierra el diálogo sin iniciar sesión.

La sesión dura 30 días en ese navegador, salvo que la cierres antes.

### Cómo recuperar la contraseña si la has olvidado

1. Pulsa "Iniciar sesión" en la franja superior y, en el diálogo, "¿Has olvidado tu contraseña?", debajo de la contraseña.
2. Escribe el correo electrónico de tu cuenta y pulsa "Enviar el enlace". La página te indica que, si hay una cuenta con ese correo, te ha enviado un enlace. Dice lo mismo aunque el correo no sea de ninguna cuenta, para no revelar qué correos están registrados.
3. Abre el correo "Recupera tu contraseña de Portfolios fotográficos" y pulsa "Elegir una contraseña nueva". Si no lo encuentras, mira en la carpeta de correo no deseado. Si no te ha llegado, pulsa "No me ha llegado" y vuelve a pedirlo pasado un minuto.
4. En la página "Nueva contraseña", escribe la contraseña nueva en "Contraseña nueva" y otra vez en "Repetir contraseña nueva". Debe tener al menos 8 caracteres.
5. Pulsa "Cambiar contraseña". La contraseña queda cambiada y ya tienes la sesión iniciada.

![La página "Recuperar la contraseña", después de pedir el enlace](imagenes/manual-de-usuario/recuperar-contrasenya.webp)

![La página "Nueva contraseña", a la que lleva el enlace del correo](imagenes/manual-de-usuario/nueva-contrasenya.webp)

El enlace caduca en una hora y solo sirve una vez: si ya lo has usado, ha caducado o has pedido otro después, la página lo indica y ofrece "Pedir otro enlace". Al cambiar la contraseña así se cierran las sesiones que tuvieras abiertas en otros navegadores.

Para recuperar la contraseña, la cuenta debe tener un correo: las de los fotógrafos registrados lo tienen siempre. El administrador (`admin`) no tiene correo, así que no puede usarla.

### Cómo cerrar sesión

1. Pulsa tu nombre en la franja superior para abrir el menú del usuario.
2. Pulsa "Salir". La sesión se cierra y la aplicación vuelve a la portada.

El menú del usuario se cierra sin hacer nada pulsando fuera de él o con la tecla Escape.

### Cómo consultar "Mi perfil"

1. Pulsa tu nombre en la franja superior y elige "Mi perfil".
2. En "Cuenta" verás tu usuario, tu correo, tu rol, si tienes contraseña, tu tema preferido, la fecha de alta y la del último acceso.
3. Si eres fotógrafo, en "Datos personales y preferencias" verás tu nombre informal, tu nombre completo, tu descripción, cuántos portfolios y colecciones tienes, y tu firma.
4. Desde aquí puedes ir a "Editar cuenta" (en "Cuenta") y, si eres fotógrafo, a "Ver mi página" o a "Editar mis datos y foto" (en "Datos personales y preferencias").

### Cómo editar tu cuenta (usuario, contraseña y tema preferido)

1. En "Mi perfil", pulsa "Editar cuenta", en la sección "Cuenta".
2. En "Cuenta", cambia tu "Usuario" si quieres: de 3 a 30 caracteres, con letras sin tildes, números, ".", "_" o "-" (se guarda en minúsculas). Con él, o con tu correo, inicias sesión.
3. Para cambiar también la contraseña, pulsa "Cambiar contraseña", justo debajo del usuario, y escribe tu "Contraseña actual" y la "Contraseña nueva" (al menos 8 caracteres y distinta de la actual), repitiéndola en "Repetir contraseña nueva". Si te arrepientes, "No cambiar la contraseña" la deja como estaba.
4. En "Preferencias", elige el "Tema preferido": "Sin preferencia", "Oscuro" o "Claro". Se aplica cada vez que inicias sesión, en cualquier navegador.
5. Pulsa "Guardar cambios": se guarda todo a la vez (usuario, contraseña y tema) y la aplicación vuelve a "Mi perfil". "Cancelar" vuelve sin guardar nada.

Si algo no es válido no se guarda nada y aparece el aviso "No se han podido guardar los cambios" con el motivo: que el usuario ya lo usa otra persona o no tiene un formato válido, que la contraseña actual no es correcta, o que la nueva es demasiado corta o igual que la actual. El usuario del administrador ("admin") no se puede cambiar.

Al cambiar la contraseña sigues con la sesión iniciada en este navegador, pero se cierran las que tuvieras abiertas en otros: allí tendrás que volver a entrar, ya con la nueva.

### Cómo cambiar la contraseña

Se cambia en "Editar cuenta", con "Cambiar contraseña", bajo el usuario (ver "Cómo editar tu cuenta").

### Cómo elegir el tema preferido

El tema preferido se elige en "Editar cuenta" (ver "Cómo editar tu cuenta"): "Oscuro" (fondo oscuro y neutro, para que las fotos destaquen), "Claro" (papel cálido y tinta casi negra) o "Sin preferencia". Se guarda en tu cuenta, así que se aplica al iniciar sesión en cualquier navegador.

### Cómo poner o cambiar la foto de perfil

La foto de perfil aparece en el menú del usuario, en "Mi perfil" y en el formulario de tus datos. Si no tienes, se muestran tus iniciales.

1. Ve a "Mi perfil" y pulsa "Editar mis datos y foto" (o, al registrarte, usa la sección "Foto de perfil" del formulario).
2. Pulsa "Añadir foto" (o "Cambiar foto" si ya tienes una). Se abre el diálogo "Foto de perfil".
3. Elige el origen. Con "Elegir un archivo", selecciona una imagen de tu equipo. Con "Usar la cámara", espera a que desaparezca "Preparando la cámara…", colócate (la imagen se ve como en un espejo) y pulsa "Capturar"; "Volver" regresa a la elección del origen.
4. Encuadra la foto: el círculo marca la parte que se verá. Arrastra la imagen para moverla (o usa las teclas de flecha) y amplíala con el deslizador, con la rueda del ratón o con las teclas "+" y "-" (hasta cuatro veces). La imagen siempre cubre el círculo entero.
5. Pulsa "Aceptar". "Elegir otra" vuelve a la elección del origen y "Cancelar" cierra el diálogo sin cambiar nada.

![El diálogo "Foto de perfil": elegir el origen](imagenes/manual-de-usuario/foto-perfil-origen.webp)

![El diálogo "Foto de perfil": encuadrar la foto en el círculo](imagenes/manual-de-usuario/foto-perfil-encuadre.webp)

Al editar tus datos, la foto se guarda en el momento (verás "Guardando…"); en el registro y en el alta de un fotógrafo se guarda al pulsar "Crear cuenta" o "Crear fotógrafo". Para quitarla, pulsa "Quitar".

Posibles avisos: "El archivo elegido no es una imagen.", "No se ha podido abrir la imagen.", "Este navegador no permite usar la cámara aquí (hace falta una conexión segura: https o localhost)." y "No se ha podido usar la cámara: comprueba que hay una, que no la está usando otra aplicación y que has dado permiso."

## Datos del fotógrafo

### Cómo editar los datos de un fotógrafo

Puede hacerlo el propio fotógrafo (sus datos) o el administrador (los de cualquiera).

1. Abre el formulario con "Editar mis datos y foto" en "Mi perfil", con "Editar" en la cabecera de la página del fotógrafo o con "Editar" en su tarjeta de la portada.
2. En "Editar fotógrafo", cambia lo que quieras: foto de perfil, nombre informal, nombre, apellidos, correo o descripción. La contraseña no se cambia aquí: cada usuario cambia la suya en "Editar cuenta" (ver "Cómo cambiar la contraseña").
3. Pulsa "Guardar cambios". La aplicación vuelve a la página del fotógrafo. "Cancelar" vuelve sin guardar.

Si cambias el nombre informal, cambian también la dirección de la página del fotógrafo y su firma. Si algo se rechaza, verás el aviso "No se han podido guardar los cambios" con lo que se intentaba y el motivo (por ejemplo, que ya existe otro fotógrafo con ese nombre informal o que el correo ya lo usa otro usuario).

### Cómo eliminar un fotógrafo

Puede hacerlo el propio fotógrafo o el administrador. Elimina también su cuenta de usuario, de modo que ya no se podrá iniciar sesión con ella.

1. Pulsa "Eliminar" en la cabecera de la página del fotógrafo o en su tarjeta de la portada.
2. Si no tiene portfolios, se elimina sin más.
3. Si tiene portfolios, aparece el diálogo "Eliminar fotógrafo" con el mensaje "El usuario que intenta eliminar tiene portfolios creados. Si lo elimina, se perderán de forma permanente sus portfolios, colecciones y fotos. ¿Desea continuar?". Pulsa "Sí, eliminar" para eliminarlo todo o "Cancelar" para dejarlo como estaba.

La eliminación no se puede deshacer.

## Portfolios

Todas estas tareas las hace el fotógrafo dueño del portfolio o el administrador. Con la sesión iniciada, la página del fotógrafo muestra en la cabecera los iconos para editar y eliminar al fotógrafo y, debajo, a la derecha de la etiqueta "Portfolios", el icono de la llave inglesa, "Gestionar portfolios" (dentro está "+ Nuevo portfolio"). Las tarjetas de los portfolios no llevan botones: cada portfolio se edita o se elimina en "Gestionar portfolios" (o en la cabecera de su página).

![La página del fotógrafo vista por su dueño, con los botones de mantenimiento](imagenes/manual-de-usuario/fotografo-gestion.webp)

### Cómo crear un portfolio

1. En la página del fotógrafo, pulsa la llave inglesa de "Gestionar portfolios" (junto a la etiqueta "Portfolios") y, allí, "+ Nuevo portfolio".
2. Escribe el "Nombre" (obligatorio; será también su dirección en la web) y, si quieres, una "Descripción" de 200 caracteres como máximo (bajo el cuadro verás cuántos llevas).
3. Pulsa "Crear portfolio". El portfolio se añade al final de los del fotógrafo y la aplicación abre su página (o, si has empezado en "Gestionar portfolios", vuelve allí).

![El formulario "Nuevo portfolio"](imagenes/manual-de-usuario/nuevo-portfolio.webp)

Se rechaza, con el aviso "No se ha podido crear el portfolio", si el fotógrafo ya tiene otro portfolio con el mismo nombre. Cuentan como el mismo nombre los que solo se diferencian en mayúsculas, tildes, espacios o guiones ("Ciudad de noche" y "ciudad-de noche"). También se rechazan los nombres que contienen "/" o "\\" o que empiezan por un punto.

### Cómo editar un portfolio

1. Pulsa "Editar" bajo el portfolio en "Gestionar portfolios" o en la cabecera de la página del portfolio.
2. Cambia el "Nombre" o la "Descripción" (200 caracteres como máximo; si es de antes de este límite y es más larga, tendrás que acortarla para guardar). Si cambias el nombre, cambia también su dirección.
3. Pulsa "Guardar cambios". "Cancelar" vuelve sin guardar. Si has entrado desde "Gestionar portfolios", en los dos casos vuelves allí.

### Cómo eliminar un portfolio

1. Pulsa "Eliminar" bajo el portfolio en "Gestionar portfolios" (desaparece de la lista al eliminarlo) o en la cabecera de su página.
2. Si no tiene colecciones, se elimina sin más.
3. Si tiene colecciones, aparece el diálogo "Eliminar portfolio": "Este portfolio contiene colecciones. Si lo elimina, se perderán de forma permanente sus colecciones y fotos. ¿Desea continuar?". Pulsa "Sí, eliminar" o "Cancelar".

![El diálogo de confirmación al eliminar un portfolio con colecciones](imagenes/manual-de-usuario/confirmar-eliminar.webp)

### Cómo ordenar los portfolios

1. En la página del fotógrafo, pulsa la llave inglesa de "Gestionar portfolios", a la derecha de la etiqueta "Portfolios".
2. Verás los portfolios numerados en su orden actual. Arrastra cada uno al lugar que quieres que ocupe: los demás se desplazan mientras arrastras.
3. Suelta el portfolio. El nuevo orden se guarda en ese momento y es el que verán todos en la página del fotógrafo.

![La página "Gestionar portfolios": los portfolios numerados (la captura es de antes de los tres estados de visibilidad)](imagenes/manual-de-usuario/gestionar-portfolios.webp)

Para cancelar un arrastre, pulsa Escape antes de soltar: todo vuelve a su sitio. Si el orden no se puede guardar (por ejemplo, porque otra persona ha cambiado los portfolios mientras tanto), aparece "No se ha podido guardar el nuevo orden" y vuelve el orden anterior; recarga la página y repite. Ordenar arrastrando no funciona en pantallas táctiles.

### Cómo elegir quién ve un portfolio y quién puede entrar

Cada portfolio tiene uno de estos tres estados para los demás usuarios (su fotógrafo y el administrador lo ven y entran siempre):

| Estado | Icono | Qué ven los demás usuarios |
|---|---|---|
| **Visible** | Ojo | Lo ven y pueden entrar. |
| **Bloqueado** | Candado | Lo ven en la página del fotógrafo, con su nombre y un candado ("Bloqueado"), pero sin foto de portada y sin poder entrar: la tarjeta no se puede pulsar y, si escriben su dirección, ven "Acceso restringido". Tampoco pueden entrar en ninguna de sus colecciones ni ver sus fotos. |
| **Oculto** | Ojo tachado | No lo ven: no aparece en la página del fotógrafo, no cuenta en los totales y su dirección responde "Portfolio no encontrado". Sus colecciones también quedan ocultas. |

1. En "Gestionar portfolios", busca los tres iconos a la derecha del nombre del portfolio: el ojo, el candado y el ojo tachado. El resaltado es el estado actual.
2. Pulsa el del estado que quieras. Se guarda en ese momento.

Su fotógrafo y el administrador siguen viendo un portfolio bloqueado u oculto, con la marca "Bloqueado" (el candado) u "Oculto" (el ojo tachado) en la esquina de su portada y en la cabecera de su página.

## Colecciones

Todas estas tareas las hace el fotógrafo dueño de la colección o el administrador. Con la sesión iniciada, la página del portfolio muestra en la cabecera los iconos para editar y eliminar el portfolio y, debajo, a la derecha de la etiqueta "Colecciones", la llave inglesa de "Gestionar colecciones" (dentro está "+ Nueva colección"). Las tarjetas de las colecciones no llevan botones: cada colección se edita o se elimina en "Gestionar colecciones" (o en la cabecera de su página).

![La página del portfolio vista por su dueño; la colección oculta lleva la marca "Oculta"](imagenes/manual-de-usuario/portfolio-gestion.webp)

### Cómo crear una colección

1. En la página del portfolio, pulsa la llave inglesa de "Gestionar colecciones" (junto a la etiqueta "Colecciones") y, allí, "+ Nueva colección".
2. Escribe el "Nombre" (obligatorio; será también su dirección en la web) y, si quieres, una "Descripción" de 200 caracteres como máximo (bajo el cuadro verás cuántos llevas).
3. Pulsa "Crear colección". La colección se añade al final de las del portfolio y la aplicación abre su página (o, si has empezado en "Gestionar colecciones", vuelve allí).

Se rechaza, con el aviso "No se ha podido crear la colección", si el portfolio ya tiene otra colección con el mismo nombre (con las mismas equivalencias que en los portfolios).

### Cómo editar una colección

1. Pulsa "Editar" bajo la colección en "Gestionar colecciones" o en la cabecera de la página de la colección.
2. Cambia el "Nombre" o la "Descripción" (200 caracteres como máximo; si es de antes de este límite y es más larga, tendrás que acortarla para guardar).
3. Pulsa "Guardar cambios". "Cancelar" vuelve sin guardar. Si has entrado desde "Gestionar colecciones", en los dos casos vuelves allí.

### Cómo eliminar una colección

1. Pulsa "Eliminar" bajo la colección en "Gestionar colecciones" (desaparece de la lista al eliminarla) o en la cabecera de su página.
2. Si no tiene fotos, se elimina sin más.
3. Si tiene fotos, aparece el diálogo "Eliminar colección": "Esta colección contiene fotos. Si lo elimina, se perderán de forma permanente sus fotos. ¿Desea continuar?". Pulsa "Sí, eliminar" o "Cancelar".

### Cómo ordenar las colecciones de un portfolio

1. En la página del portfolio, pulsa la llave inglesa de "Gestionar colecciones", a la derecha de la etiqueta "Colecciones".
2. Arrastra cada colección al lugar que quieres que ocupe y suéltala. El orden se guarda al soltarla.

![La página "Gestionar colecciones": la estrella rellena marca la colección que da la portada al portfolio (la captura es de antes de los tres estados de visibilidad)](imagenes/manual-de-usuario/gestionar-colecciones.webp)

Funciona igual que ordenar portfolios: Escape cancela el arrastre y, si no se puede guardar, aparece "No se ha podido guardar el nuevo orden" y vuelve el orden anterior.

### Cómo elegir la colección que da la portada al portfolio

1. En "Gestionar colecciones", pulsa la estrella junto al nombre de la colección cuya portada quieres usar para el portfolio. La estrella queda rellena.
2. Para quitarla, vuelve a pulsar la estrella rellena.

Mientras no elijas ninguna, la portada del portfolio es la de la primera colección. Si eliminas la colección elegida, vuelve a usarse la primera.

### Cómo elegir quién ve una colección y quién puede entrar

Las colecciones tienen los mismos tres estados que los portfolios: **visible** (el ojo: cualquiera la ve y entra), **bloqueada** (el candado: los demás la ven en el portfolio, con su nombre y el candado, pero sin portada y sin poder entrar ni ver sus fotos; si escriben su dirección, ven "Acceso restringido") y **oculta** (el ojo tachado: no la ven, no cuenta en los totales y su dirección responde "Colección no encontrada").

1. En "Gestionar colecciones", pulsa el icono del estado que quieras a la derecha de la colección: el ojo, el candado o el ojo tachado.
2. Se guarda en ese momento. Su fotógrafo y el administrador la siguen viendo, con la marca "Bloqueada" u "Oculta".

Lo que elijas para el portfolio vale también para sus colecciones: si el portfolio está oculto, los demás tampoco ven sus colecciones, y si está bloqueado, no pueden entrar en ninguna, aunque ellas estén visibles. La página lo recuerda con un aviso.

## Fotos

Todas estas tareas se hacen en "Gestionar fotos", la página de mantenimiento de una colección, por su fotógrafo o por el administrador.

### Cómo entrar en "Gestionar fotos"

1. Abre la página de la colección.
2. Pulsa la llave inglesa de "Gestionar fotos", bajo la cabecera, a la derecha de la etiqueta "Fotos".
3. Para volver, pulsa "← Volver a la colección \"(su nombre)\"".

![La página "Gestionar fotos": la zona para añadir fotos y, debajo, las fotos numeradas con su título, la estrella de portada y "Eliminar"](imagenes/manual-de-usuario/gestionar-fotos.webp)

### Cómo subir fotos a una colección

1. En "Gestionar fotos", arrastra las fotos desde tu equipo hasta la zona "Arrastra aquí las fotos", o pulsa "elígelas en tu equipo" y selecciónalas. Puedes añadir varias a la vez.
2. Las fotos se suben de una en una, en el orden en que las añadiste. Mientras tanto, la lista muestra "En espera" o "Subiendo…" junto a cada una, y arriba "Subiendo N fotos…".
3. Cada foto subida aparece al final de la cuadrícula de la colección.
4. Cuando terminan de subirse todas, aparece el diálogo "Fotos subidas" ("Se han añadido las N fotos a la colección."). Pulsa "Aceptar". Si alguna no se ha podido añadir, el diálogo no aparece: esa foto se queda en la lista con el motivo.

Se admiten imágenes JPEG, PNG o WebP de hasta 25 MB cada una. La aplicación guarda cada foto en formato AVIF, con el mismo nombre y la extensión `.avif` ("Playa.jpg" se guarda como "Playa.avif") y reducida si su lado largo pasa de 3840 píxeles. La foto original no se conserva, pero sí:

- **Su perfil de color**: los colores de las fotos de gama amplia (Display P3 de los móviles, Adobe RGB de las cámaras) se respetan tal cual.
- **Sus datos EXIF** (cámara, objetivo, exposición, fecha, autor, copyright…), dentro de la foto, **salvo la ubicación GPS**, para que no la pueda leer quien descargue la foto. La aplicación guarda además una copia de todos estos datos, ubicación incluida, que no se muestra a nadie.


Si una foto no se puede añadir, se queda en la lista con el motivo, por ejemplo:

- "No es una imagen JPEG, PNG o WebP." o "Ocupa más de 25 MB." (lo detecta el navegador antes de subirla).
- "Ya existe otra foto con el mismo fichero ("Playa.avif") en esta colección." Esto pasa también al subir "Playa.png" si ya existe "Playa.jpg", porque ambas se guardarían como "Playa.avif". Cambia el nombre del archivo y vuelve a subirla.
- "El fichero "…" no es una imagen JPEG, PNG o WebP de como máximo 25 MB." si el archivo está dañado o no es lo que parece.

![Dos fotos rechazadas: un archivo que no es una imagen y otro con el nombre de una foto que ya está en la colección](imagenes/manual-de-usuario/subida-rechazada.webp)

Pulsa "Descartar avisos" para limpiar de la lista las fotos que no se han podido añadir.

### Cómo poner o cambiar el título de una foto

1. En "Gestionar fotos", pulsa el cuadro de texto que hay bajo la foto (si no tiene título, muestra "Sin título").
2. Escribe el título, de 30 caracteres como máximo: debajo del cuadro verás cuántos llevas (p. ej. "12/30"). Si no cabe en una línea, el cuadro crece para que se vea entero.
3. Pulsa Intro o sal del cuadro: el título se guarda. Escape deshace lo escrito.

Para dejar una foto sin título, vacía el cuadro (o escribe "Sin título"). El título aparece debajo de la foto en el visor.

### Cómo elegir la foto de portada de una colección

1. En "Gestionar fotos", pulsa la estrella que hay debajo de la foto, a la izquierda. La estrella queda rellena.
2. Para quitarla, vuelve a pulsar la estrella rellena.

Mientras no elijas ninguna, la portada es la primera foto. Si eliminas la foto de portada, pasa a serlo la primera.

### Cómo ordenar las fotos

1. En "Gestionar fotos", arrastra cada foto (la tarjeta entera) al lugar que quieres que ocupe. Las fotos están numeradas y la cuadrícula muestra el resultado mientras arrastras.
2. Suelta la foto. El orden se guarda en ese momento y es el de la página de la colección y el del visor.

Escape cancela el arrastre. No se puede reordenar mientras se suben o se eliminan fotos, ni mientras se escribe un título. Si el orden no se puede guardar, aparece el motivo y vuelve el orden anterior.

### Cómo eliminar una foto

1. En "Gestionar fotos", pulsa "Eliminar" debajo de la foto, a la derecha.
2. En el diálogo "Eliminar foto" ("Se eliminará esta foto de forma permanente. ¿Desea continuar?"), pulsa "Sí, eliminar" o "Cancelar".

## Administración

### Cómo completar el primer uso

La primera vez que se usa la aplicación, cualquier página lleva a la bienvenida, y no se puede usar nada más hasta completarla.

1. En "Bienvenido", escribe el "Usuario" y la "Contraseña" del administrador. Las iniciales son `admin` y `admin`, como indica la propia página.
2. Deja marcada la casilla "Cambiar ahora la contraseña del administrador (recomendado)" y escribe la "Contraseña nueva" (al menos 8 caracteres) y su repetición. Si desmarcas la casilla, podrás cambiarla más adelante.
3. Pulsa "Empezar". La aplicación queda configurada, el administrador queda con la sesión iniciada y se abre la portada.

![La bienvenida del primer uso](imagenes/manual-de-usuario/primer-uso.webp)

Si las credenciales no son correctas, aparece "No se ha podido completar la configuración" con el motivo. La contraseña nueva debe ser distinta de la actual. El primer uso solo se completa una vez.

### Cómo abrir «Administración»

«Administración» reúne lo que solo puede cambiar el administrador: el modo mantenimiento, los recursos publicados y los enlaces a dar de alta un fotógrafo y a cambiar su contraseña.

1. Con la sesión del administrador iniciada, pulsa tu nombre en la franja superior para abrir el menú.
2. Pulsa "Administración". También se llega escribiendo la dirección `/admin`.

Si escribes `/admin` sin haber iniciado sesión, la aplicación te lleva a "Acceso del administrador" para que entres (ver "Cómo entrar con el modo mantenimiento activado"). Si otro usuario escribe esa dirección, vuelve a la portada. "← Volver a la lista de fotógrafos", arriba, lleva a la portada.

### Cómo activar y desactivar el modo mantenimiento

Con el modo mantenimiento activado, solo el administrador puede usar la aplicación; todos los demás, con o sin sesión, ven únicamente el aviso "Se están realizando labores de mantenimiento. Sentimos las molestias." (ver "Si la aplicación está en mantenimiento"). Sirve para hacer cambios o revisiones sin que nadie use la aplicación a medias. Los buscadores reciben también la indicación de que vuelvan más tarde.

1. En «Administración», en el apartado "Modo mantenimiento", mira el "Estado": "activado" o "desactivado". Encima está el aviso que verán los demás.
2. Pulsa "Activar el modo mantenimiento".
3. En el diálogo "¿Activar el modo mantenimiento?" pulsa "Sí, activar" (o "Cancelar"). El estado pasa a "activado" y en la franja superior aparece la marca "En mantenimiento", que lleva a «Administración». Tú sigues viendo y usando la aplicación con normalidad.
4. Para terminar, pulsa "Desactivar el modo mantenimiento" (no pide confirmación). Quien tenga el aviso en pantalla vuelve a ver la aplicación en menos de un minuto, sin hacer nada.

Si no se puede cambiar, aparece arriba "No se ha podido cambiar el modo mantenimiento." y el estado no cambia.

### Cómo entrar con el modo mantenimiento activado

Mientras está activado, la aplicación no muestra "Iniciar sesión" a nadie. Si has cerrado la sesión (o la abres en otro navegador):

1. Escribe la dirección `/admin` (o la de otra página del administrador).
2. Se abre "Acceso del administrador", con el diálogo "Iniciar sesión". Escribe el usuario y la contraseña del administrador y pulsa "Entrar". Si has cerrado el diálogo, vuelve a abrirlo con "Iniciar sesión".
3. Se abre «Administración» (o la página que habías escrito).

"Acceso del administrador" es solo para el administrador: cualquier otro usuario que intente entrar ahí con el modo mantenimiento activado se queda sin sesión y sigue viendo el aviso.

### Cómo elegir qué recursos se publican

Los recursos que no están publicados no aparecen en "Recursos" para nadie, tampoco para el administrador: la lista de "Recursos" es la misma para todos.

1. En «Administración», busca el apartado "Recursos": la lista completa de recursos, numerados, cada uno con un interruptor, su título, su estado ("Visible" u "Oculto") y "Ver".
2. Para revisar uno antes de publicarlo, pulsa "Ver": se abre su página, aunque esté oculto, con la marca "Oculto" sobre el título.
3. Pulsa el interruptor de un recurso para publicarlo ("Visible") o retirarlo ("Oculto"). Se guarda en ese momento.

Cada versión de la aplicación trae sus recursos, unos publicados y otros no; mientras no cambies uno, sigue como viene. Si no se puede guardar, aparece arriba "No se ha podido cambiar la visibilidad de «…»." y el interruptor vuelve a como estaba.

### Cómo cambiar la contraseña del administrador

Se puede cambiar en "Editar cuenta", como cualquier usuario (ver "Cómo editar tu cuenta"), o en una página propia:

1. En «Administración», pulsa "Cambiar la contraseña del administrador", en "Otras opciones" (o escribe la dirección `/admin/contrasenya`).
2. Escribe la "Contraseña actual", la "Contraseña nueva" (al menos 8 caracteres y distinta de la actual) y repítela.
3. Pulsa "Cambiar contraseña". Aparece "La contraseña se ha cambiado.". "Volver" lleva a la portada.

![La página "Contraseña del administrador"](imagenes/manual-de-usuario/admin-contrasenya.webp)

Si la contraseña actual no es correcta o la nueva no cumple los requisitos, aparece "No se ha podido cambiar la contraseña" con el motivo.

### Cómo dar de alta un fotógrafo

Lo normal es que cada fotógrafo se registre él mismo. El administrador también puede darlo de alta.

1. En «Administración», pulsa "Dar de alta un fotógrafo", en "Otras opciones" (o escribe la dirección `/admin/fotografos/nuevo`).
2. En "Nuevo fotógrafo", rellena los mismos datos que en el registro, salvo el usuario: la foto de perfil, el nombre informal, el nombre y el primer apellido (obligatorios), y el segundo apellido, el correo, la descripción y la contraseña (opcionales).
3. Pulsa "Crear fotógrafo". Se abre la página del nuevo fotógrafo.

![El formulario "Nuevo fotógrafo" del administrador](imagenes/manual-de-usuario/admin-nuevo-fotografo.webp)

El nombre de usuario se calcula solo (la inicial del nombre y las tres primeras letras del primer apellido, sin tildes) y el fotógrafo lo puede ver en "Mi perfil"; también puede iniciar sesión con su correo. Si no se le pone contraseña, no podrá iniciar sesión hasta que la elija él mismo con "¿Has olvidado tu contraseña?" (ver "Cómo recuperar la contraseña si la has olvidado"), para lo que necesita tener correo. Los rechazos son los mismos que en el registro, con el aviso "No se ha podido crear el fotógrafo".

### Qué más puede hacer el administrador

El administrador ve en la página de cualquier fotógrafo los mismos botones que el propio fotógrafo, de modo que puede hacer todas las tareas de los apartados "Datos del fotógrafo", "Portfolios", "Colecciones" y "Fotos" sobre cualquiera de ellos, incluido lo que esté oculto o bloqueado. No tiene página de fotógrafo propia, así que no tiene portfolios.

## Acerca de la aplicación

1. Pulsa el botón "?" de la franja superior. Se abre "Acerca de", con la versión de la aplicación y la de su base de datos (cada una con su fecha), su autor y sus colaboradores.
2. Pulsa "Manual del fotógrafo" para abrir el manual pensado para los fotógrafos sin salir de la aplicación. Ciérralo con "×" o con la tecla Escape para volver a donde estabas.
3. Cierra "Acerca de" con "Cerrar" o con la tecla Escape.

## Cuando algo se rechaza

La aplicación no permite ciertas cosas (dos portfolios con el mismo nombre, un correo ya usado, una foto repetida…). Cuando ocurre, nada se guarda y se avisa así:

- **En los formularios** (registro, fotógrafo, portfolio, colección, primer uso y contraseña del administrador), arriba del formulario aparece un aviso con un título ("No se ha podido crear el portfolio", "No se han podido guardar los cambios"…), lo que se intentaba hacer ("Se intentaba: …") y el motivo ("Motivo: …"). La página se desplaza sola hasta el aviso. Corrige el dato y vuelve a pulsar el botón.
- **En el navegador, antes de enviar**, los campos mal rellenados muestran su error debajo ("Indica un nombre informal.", "El correo no tiene un formato válido.", "La contraseña debe tener al menos 8 caracteres.", "Las contraseñas no coinciden.").
- **En las páginas de gestión** ("Gestionar portfolios", "Gestionar colecciones", "Gestionar fotos"), aparece un aviso con el motivo ("No se ha podido guardar el nuevo orden", "No se ha podido cambiar la visibilidad", "No se ha podido cambiar la portada"…) y lo cambiado vuelve a como estaba.
- **Al eliminar algo que tiene contenido** (un fotógrafo con portfolios, un portfolio con colecciones, una colección con fotos), la aplicación no lo borra a la primera: muestra un diálogo con lo que se perdería y solo lo elimina si se pulsa "Sí, eliminar". Las fotos piden siempre confirmación.
- **Si no se puede contactar con el servidor**, aparece "No se ha podido conectar con el servidor.".

![Aviso de un registro rechazado porque el nombre informal ya lo usa otro fotógrafo](imagenes/manual-de-usuario/aviso-regla.webp)
