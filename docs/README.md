# Documentación

Catálogo de documentos sobre la aplicación, en Markdown y organizado en dos secciones (la funcional, con dos subsecciones). Los genera y
mantiene el agente `documentador` (`.claude/agents/documentador.md`).

Todo el catálogo se puede leer en una sola página: [documentacion.html](documentacion.html), con la
versión de la aplicación en la cabecera y un menú con las dos secciones. Se genera a partir de los
documentos Markdown y hay que regenerarla cada vez que se crea o cambia uno:

```
node docs/generar-html.mjs
```

## Documentación técnica (`tecnica/`)

Cómo está hecha la aplicación y cómo se mantiene.

- [Ciclo de vida del desarrollo y del despliegue](tecnica/ciclo-de-vida-del-desarrollo.md) — el código en pocas palabras, el trabajo con ramas de git, la publicación de versiones, la construcción de las imágenes Docker y el despliegue en el NAS con el pivote entre dos proyectos. Para quien desarrolla y despliega la aplicación.
- [GitHub Container Registry (ghcr.io)](tecnica/ghcr.md) — qué es un registro de imágenes y ghcr.io, cómo llegan a él las imágenes del proyecto y cómo se consultan, se descargan, se fijan por versión y se vuelve a una anterior. Para el autor y los colaboradores que usan Docker sin haber trabajado con un registro.
- [Instalación en un NAS UGREEN](tecnica/instalacion-nas-ugreen.md) — instalar (con la interfaz de la aplicación Docker o por SSH), actualizar, hacer copias y mantener la aplicación en un NAS UGREEN con UGOS Pro y Docker. Para quien administra el NAS.
- [Despliegue de la 2.11.0 en el NAS](tecnica/despliegue-nas-2.11.0.md) — paso a paso del despliegue de la versión 2.11.0 con el pivote de vuelta a `portfolio-fotografico`, con la corrección de `PUBLIC_URL` en lo publicado. Para quien administra el NAS.
- [Despliegue de la 2.10.0 en el NAS](tecnica/despliegue-nas-2.10.0.md) — paso a paso del despliegue de la versión 2.10.0 con el pivote entre los dos proyectos: copia de los datos al proyecto en reserva, pruebas en la red local, corte en Cloudflare y vuelta atrás. Para quien administra el NAS.

## Documentación funcional (`funcional/`)

Qué hace la aplicación, con qué condiciones y cómo se usa. Se divide en dos subsecciones, cada una en su subcarpeta.

### Descripción de la funcionalidad (`funcional/descripcion/`)

Qué se puede hacer en la aplicación y qué no permite.

- [Casos de uso](funcional/descripcion/casos-de-uso.md) — todo lo que un usuario puede hacer hoy en la aplicación y con qué condiciones. Para quien necesita saber qué hace la aplicación sin leer el código.
- [Reglas de negocio](funcional/descripcion/reglas-de-negocio.md) — catálogo de todo lo que la aplicación no permite: código, qué exige, mensaje y operaciones en las que se comprueba cada regla. Para quien necesita conocer las restricciones y para quien las mantiene.

Los casos de uso y las reglas de negocio se publican también juntos en una sola página, con una introducción: [casos-de-uso-y-reglas-de-negocio.html](casos-de-uso-y-reglas-de-negocio.html). La genera `node docs/generar-html.mjs` a partir de los dos documentos (lista `FUSIONES`).

### Uso de la aplicación (`funcional/uso/`)

Cómo se usa, paso a paso.

- [Manual de usuario](funcional/uso/manual-de-usuario.md) — cómo se hace, paso a paso, cada gestión de la aplicación: ver el catálogo y los recursos, la cuenta y la sesión, los portfolios, las colecciones y las fotos, y la administración (modo mantenimiento y recursos publicados incluidos). Para quien usa la aplicación: visitantes, fotógrafos y el administrador.
- [Manual del fotógrafo](funcional/uso/manual-del-fotografo.md) — el manual de usuario sin las gestiones del administrador: ver el catálogo, la cuenta y la sesión, sus datos, y sus portfolios, colecciones y fotos. Para fotógrafos. También en su propia página: [manual-del-fotografo.html](manual-del-fotografo.html).
