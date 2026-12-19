---
title: "Antes del iceberg de Kubernetes: todo lo que debemos entender para llegar hasta aquí"
publicationDate: 2026-12-19
summary: "Del npm run dev a un clúster: procesos, servidores, máquinas virtuales, contenedores, réplicas y balanceo de carga. Los problemas que Kubernetes intenta resolver, antes de crear el primer Pod."
tags: ["kubernetes", "docker", "devops", "ckad"]
syndication:
  publisher: "Medium"
translationSlug: "before-the-kubernetes-iceberg"
---

Hace años me gradué de la universidad. Cuando empiezas en el mundo de la tecnología, te das cuenta de lo amplio que es: analistas, desarrolladores, arquitectos, seguridad, infraestructura, consultores de tecnologías particulares… Hay demasiadas áreas.

![Un muñeco en una rotonda con carreteras hacia frontend, backend, cloud y DevOps, redes, ciberseguridad, datos, IA y otras áreas de la tecnología](../images/kubernetes-iceberg/career-paths-es.png)

El mundo de las redes siempre me llamó la atención. En la carrera, mis mejores notas fueron en Administración de Sistemas y Redes, desde capturar paquetes TCP/IP con Wireshark hasta montar redes con Cisco Packet Tracer.

Con el tiempo terminé interesándome por la filosofía DevOps y, coincidiendo con la época en la que Kubernetes estaba de moda, empecé a estudiarlo de forma intermitente.

Hoy en día se podría decir que Kubernetes se ha convertido prácticamente en un estándar de la industria entre las compañías que utilizan contenedores en producción.

Mi intención ahora es prepararme para el examen CKAD. ¿Lo conseguiré? ¿Abandonaré a mitad de camino? Lo descubriremos juntos.

Iré escribiendo artículos para obligarme un poquito más a mantener la constancia, donde contaré las cosas que me resulten curiosas y cómo voy preparándome para la certificación.

## Empecemos desde el principio

Kubernetes es una locura. Literalmente existe el concepto del iceberg de Kubernetes, que refleja bastante bien la cantidad de conceptos y tecnologías que hay detrás.

Y por si fuera poco, es un ecosistema que está en constante evolución. Aparecen nuevas APIs, otras dejan de evolucionar y algunos componentes terminan desapareciendo, como hemos visto con la [retirada de Ingress NGINX](https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/) y la transición hacia Gateway API.

Lo curioso es que mantenerse actualizado no es únicamente una cuestión técnica, sino también económica. Por ejemplo, en AWS, mantener un clúster de Kubernetes con una versión fuera del periodo de soporte estándar puede multiplicar por seis su coste de gestión: [0,60 $ por clúster y hora en soporte extendido frente a 0,10 $ en el estándar](https://aws.amazon.com/eks/pricing/).

Es decir, no solo tienes que aprender Kubernetes, sino que también tienes que mantenerte al día con su evolución.

Como desarrolladores de software, estamos acostumbrados a ejecutar comandos como `npm run dev` o `gradle bootRun` para levantar nuestras aplicaciones en local.

Pero, cuando hacemos esto, ¿realmente entendemos qué está ocurriendo en nuestro ordenador?

Estamos tan acostumbrados a ejecutar un comando, abrir el navegador y ver nuestra aplicación funcionando que rara vez nos detenemos a pensar en todo lo que sucede por debajo.

- ¿Qué es un proceso?
- ¿Quién le asigna memoria y tiempo de CPU?
- ¿Qué significa que una aplicación esté escuchando en un puerto?
- ¿Cómo se comunica con otras aplicaciones?
- ¿Qué ocurre si el proceso termina inesperadamente?
- ¿Podemos ejecutar varias instancias de una misma aplicación?

Puede parecer que nos estamos alejando de Kubernetes, pero precisamente estamos empezando a entender los problemas que Kubernetes intenta resolver.

## Nuestra aplicación no es más que un proceso

Cuando ejecutamos nuestra aplicación, independientemente del lenguaje de programación o framework que utilicemos, lo que tenemos finalmente es uno o varios procesos ejecutándose en nuestro sistema operativo.

![Qué ocurre al ejecutar npm run dev o gradle bootRun: el sistema operativo crea un proceso, la aplicación abre un servidor en localhost y el navegador se conecta a ese puerto](../images/kubernetes-iceberg/local-command-es.png)

Estos procesos tienen un identificador (PID), consumen memoria RAM, utilizan tiempo de CPU y pueden establecer comunicaciones a través de la red.

De hecho, podemos comprobarlo nosotros mismos. Si tenemos una aplicación escuchando en el puerto 8080, en macOS o Linux podemos ejecutar el siguiente comando:

```bash
lsof -iTCP:8080 -sTCP:LISTEN -nP
```

Esto nos permite identificar qué proceso está escuchando en ese puerto. Si te interesa qué significa cada puerto abierto y quién puede llegar a él, lo cuento en [¿quién puede entrar por los puertos de tu ordenador?](/blog/que-esta-escuchando-tu-ordenador/).

También podemos utilizar el comando `top` para observar los procesos que se están ejecutando en nuestro ordenador y los recursos que están consumiendo.

Algo que me parece interesante es que, independientemente de la complejidad de nuestra aplicación, desde el punto de vista del sistema operativo seguimos hablando de procesos, memoria, CPU, ficheros y comunicaciones de red.

Hasta aquí, nada especialmente complicado. Tenemos nuestro ordenador, un sistema operativo y una aplicación ejecutándose sobre él.

## ¿Y si queremos que otras personas utilicen nuestra aplicación?

Imaginemos que hemos desarrollado una aplicación para gestionar tareas y queremos compartirla con nuestros amigos.

Hasta ahora accedíamos a ella mediante `http://localhost:8080`.

Sin embargo, si le enviamos esa dirección a un amigo, evidentemente no va a funcionar. Su `localhost` hace referencia a su propio ordenador, no al nuestro.

Podríamos configurar nuestra aplicación para que escuchase en `0.0.0.0:8080`, en lugar de hacerlo únicamente en `127.0.0.1:8080`.

Es importante tener cuidado con esto. Configurar nuestra aplicación para que escuche en `0.0.0.0:8080` implica que estará aceptando conexiones en todas las interfaces de red IPv4 de nuestra máquina.

En una red doméstica, normalmente estaremos detrás de un router que utiliza NAT y dispone de un firewall. Sin embargo, si hacemos lo mismo en un servidor con una dirección IP pública y sin reglas de firewall adecuadas, podríamos estar exponiendo nuestra aplicación directamente a Internet.

Como desarrolladores, no solo debemos entender cómo hacer que nuestra aplicación sea accesible, sino también desde dónde y para quién queremos que lo sea.

Evidentemente, tampoco vamos a dejar nuestro ordenador personal encendido las 24 horas del día para que nuestros amigos puedan utilizar nuestra aplicación.

Necesitamos otra máquina, una que esté disponible permanentemente, conectada a una red y preparada para ejecutar nuestra aplicación.

Es aquí donde aparece el concepto de servidor.

## Nuestra aplicación en un servidor

Algo que puede parecer evidente, pero que considero importante interiorizar, es que un servidor no deja de ser, en este contexto, otro ordenador.

Puede ser una máquina física, una máquina virtual contratada en AWS o incluso un ordenador antiguo que tengamos en casa.

En esencia, seguimos haciendo exactamente lo mismo que hacíamos en nuestro ordenador personal: ejecutar procesos sobre un sistema operativo.

Podríamos contratar una máquina virtual, conectarnos mediante SSH, instalar Java, copiar nuestro fichero JAR y ejecutar nuestra aplicación:

```bash
java -jar mi-aplicacion.jar
```

Configuraríamos la red, los permisos necesarios y, si queremos ofrecer un servicio público, nuestro dominio y HTTPS, entre otras cosas.

Ya tenemos nuestra aplicación desplegada.

¡Acabamos de convertirnos en administradores de sistemas sin darnos cuenta!

Sin embargo, empiezan a surgir algunas preguntas:

- ¿Quién se encarga de arrancar la aplicación cuando se reinicia el servidor?
- ¿Qué ocurre si el proceso termina inesperadamente?
- ¿Dónde almacenamos los logs?
- ¿Cómo desplegamos una nueva versión?
- ¿Cómo gestionamos las variables de entorno?
- ¿Qué ocurre si queremos ejecutar varias aplicaciones en ese mismo servidor?

Para muchos de estos problemas existen herramientas tradicionales como systemd, servidores web, proxies inversos y scripts de automatización.

Y perfectamente podríamos construir una infraestructura de producción utilizando estas herramientas, sin necesidad de utilizar contenedores ni Kubernetes.

Pero vamos a complicar un poquito más las cosas.

## En mi máquina funciona

Probablemente una de las frases más famosas de la historia del desarrollo de software. Imaginemos que nuestra aplicación está desarrollada con Java 21, pero el servidor donde queremos desplegarla tiene Java 17.

Además, tenemos otra aplicación que necesita Java 17 y una tercera que requiere una determinada versión de Node.js. Cada aplicación tiene sus propias dependencias, configuraciones y requisitos.

Podemos instalar diferentes versiones de estos entornos de ejecución y gestionar sus configuraciones de forma independiente. No es imposible, pero a medida que aumenta el número de aplicaciones, también aumenta la complejidad de mantener ese servidor.

Y no solo hablamos del servidor de producción. Tenemos nuestro entorno local, el entorno de desarrollo, el entorno de testing, el entorno de preproducción y finalmente producción.

- ¿Cómo garantizamos que nuestra aplicación se comporta de la misma manera en todos ellos?
- ¿Y si pudiéramos empaquetar nuestra aplicación junto con todo lo que necesita para ejecutarse?
- ¿Y si además pudiéramos aislarla del resto de aplicaciones?

## Las máquinas virtuales

Una de las formas de conseguir este aislamiento es mediante la virtualización. Gracias a un hipervisor (no preguntes lo que es, porque da para otro artículo), podemos ejecutar varias máquinas virtuales sobre una misma máquina física.

Cada una de estas máquinas virtuales dispone de sus propios recursos virtualizados y de su propio sistema operativo, incluyendo su propio kernel.

Podríamos tener una máquina física ejecutando:

- Una máquina virtual con Ubuntu y Java 21.
- Otra máquina virtual con Debian y Java 17.
- Otra máquina virtual con Windows.
- Otra máquina virtual dedicada a nuestra base de datos.

Cada máquina virtual tiene su propio entorno, independientemente de lo que esté ocurriendo en las demás.

Esto nos proporciona un nivel de aislamiento importante y nos permite aprovechar mejor los recursos de una máquina física.

Sin embargo, estamos ejecutando sistemas operativos completos.

Si queremos ejecutar diez aplicaciones pequeñas, ¿realmente necesitamos diez sistemas operativos independientes?

¿No existe alguna forma de aislar directamente los procesos?

## Los contenedores

Y aquí empiezan a aparecer conceptos que me resultan especialmente interesantes.

Un contenedor no es una máquina virtual pequeña, aunque cuando empezamos a estudiar Docker pueda dar esa sensación.

En esencia, un contenedor ejecuta uno o varios procesos en un entorno aislado.

A diferencia de las máquinas virtuales, los contenedores Linux comparten el kernel del sistema operativo que los ejecuta.

Pero ¿cómo es posible que varios procesos compartan el mismo kernel y, al mismo tiempo, tengan entornos independientes?

Linux dispone de mecanismos que permiten conseguir esto. Dos de los conceptos más importantes son los namespaces y los cgroups.

Los namespaces permiten aislar la visión que tiene un proceso de determinados recursos del sistema.

Por ejemplo, un proceso puede disponer de su propio espacio de identificadores de procesos, sus propias interfaces de red o su propia visión del sistema de ficheros.

Por otro lado, los cgroups permiten controlar y contabilizar el consumo de recursos de grupos de procesos, como la memoria y la CPU.

Simplificándolo bastante:

- Los namespaces determinan qué recursos puede ver un proceso.
- Los cgroups permiten controlar qué cantidad de determinados recursos puede utilizar.

Combinando estos mecanismos con otras funcionalidades del sistema operativo, podemos ejecutar aplicaciones en entornos aislados sin necesidad de arrancar un sistema operativo completo para cada una.

Y lo curioso es que seguimos hablando de aquello con lo que empezamos este artículo: procesos ejecutándose sobre un sistema operativo.

## Entonces, ¿qué es Docker?

Docker nos proporciona herramientas para construir, distribuir y ejecutar aplicaciones utilizando contenedores, sin necesidad de gestionar manualmente todos esos mecanismos de bajo nivel.

Aquí aparecen dos conceptos que considero fundamentales: imagen y contenedor.

Una **imagen** contiene nuestra aplicación, su entorno de ejecución, sus dependencias, los ficheros necesarios y la configuración para iniciar su ejecución.

Un **contenedor** es una instancia de esa imagen que podemos crear y ejecutar.

Si venimos del mundo de la programación orientada a objetos, podemos utilizar una analogía: una imagen sería algo parecido a una clase y un contenedor sería una instancia de esa clase.

No es una equivalencia exacta, pero puede ayudarnos a entender la diferencia.

Podemos construir una imagen de nuestra aplicación y crear varios contenedores a partir de ella.

Nuestra aplicación deja de depender tanto de cómo está configurado el servidor donde queremos ejecutarla, porque gran parte de su entorno de ejecución viene empaquetado dentro de la propia imagen.

Además, podemos almacenar estas imágenes en un registro de contenedores, como Docker Hub o Amazon ECR, para distribuirlas entre diferentes máquinas.

Esto cambia bastante nuestra forma de desplegar software.

En lugar de preparar manualmente cada servidor para ejecutar nuestra aplicación, podemos distribuir una imagen y ejecutar contenedores a partir de ella en entornos compatibles.

## Volvamos a nuestro localhost

Antes ejecutábamos nuestra aplicación mediante:

```bash
gradle bootRun
```

Ahora, suponiendo que hemos construido una imagen de nuestra aplicación, podríamos ejecutarla mediante:

```bash
docker run -p 127.0.0.1:8080:8080 mi-aplicacion:1.0
```

Hay un detalle interesante en este comando.

¿Por qué tenemos que especificar dos veces el puerto 8080?

Porque, utilizando la configuración habitual de red de Docker, nuestro contenedor dispone de su propio entorno de red (lo explico en la píldora de [redes en Docker](/pildoras/docker/redes/)).

El primer puerto corresponde a nuestra máquina y el segundo al contenedor.

Estamos indicando a Docker que las conexiones recibidas en el puerto 8080 de la interfaz de loopback de nuestra máquina se redirijan al puerto 8080 del contenedor.

De esta manera, suponiendo que nuestra aplicación escucha en una interfaz accesible dentro del contenedor, podemos seguir accediendo a ella desde nuestro navegador mediante `http://localhost:8080`.

Desde el punto de vista del usuario, aparentemente no ha cambiado nada.

Sin embargo, ahora nuestra aplicación está ejecutándose dentro de un entorno aislado.

Y esto nos permite hacer cosas interesantes.

Podríamos ejecutar tres contenedores de nuestra aplicación, todos escuchando internamente en el puerto 8080, pero publicando diferentes puertos de nuestra máquina:

```bash
docker run -d -p 127.0.0.1:8081:8080 mi-aplicacion:1.0
docker run -d -p 127.0.0.1:8082:8080 mi-aplicacion:1.0
docker run -d -p 127.0.0.1:8083:8080 mi-aplicacion:1.0
```

Tenemos tres instancias de nuestra aplicación ejecutándose de forma aislada a partir de la misma imagen.

Acabamos de introducir, casi sin darnos cuenta, otro concepto importante: las réplicas.

## ¿Y si nuestra aplicación empieza a tener éxito?

Volvamos a nuestra aplicación para gestionar tareas.

Inicialmente éramos los únicos usuarios. Después empezaron a utilizarla nuestros amigos y, por algún motivo, nuestra aplicación se ha hecho popular.

Pasamos de tener diez usuarios a tener miles.

Nuestra aplicación empieza a recibir más peticiones, consume más memoria y utiliza más CPU.

Llegados a este punto, tenemos dos posibles formas de aumentar nuestra capacidad.

### Escalado vertical (Scale Up)

Consiste en aumentar los recursos de la máquina donde estamos ejecutando nuestra aplicación.

Si tenemos un servidor con 4 GB de RAM y 2 CPU virtuales, podríamos pasar a uno con 16 GB de RAM y 8 CPU virtuales.

Seguimos teniendo una máquina, pero ahora es más potente.

### Escalado horizontal (Scale Out)

En lugar de aumentar únicamente los recursos de una máquina, podemos ejecutar más instancias de nuestra aplicación para distribuir el trabajo entre ellas, incluso utilizando varias máquinas.

En lugar de tener una única instancia atendiendo todas las peticiones, podríamos tener tres, cinco o diez.

Evidentemente, nuestra aplicación debe estar preparada para funcionar de esta manera. Si almacenamos las sesiones de los usuarios o información importante únicamente en la memoria de cada instancia, por ejemplo, podemos encontrarnos con problemas (sticky sessions).

Pero supongamos que nuestra aplicación está diseñada para que sus instancias puedan ser intercambiables.

Ahora tenemos tres contenedores ejecutando exactamente la misma aplicación.

¿Cómo saben nuestros usuarios a cuál de ellos tienen que conectarse?

## El balanceador de carga

No tendría mucho sentido decirles a nuestros usuarios que utilicen diferentes URLs dependiendo de lo ocupada que esté cada instancia de nuestra aplicación.

Necesitamos un punto de entrada común.

Aquí aparece el concepto de Load Balancer, o balanceador de carga.

Los usuarios realizan sus peticiones a través de una misma dirección y el balanceador se encarga de distribuir el tráfico entre las instancias disponibles de nuestra aplicación.

De forma simplificada, tendríamos algo así:

- Usuario 1 → Balanceador → Instancia 1.
- Usuario 2 → Balanceador → Instancia 2.
- Usuario 3 → Balanceador → Instancia 3.

De esta manera, podemos distribuir la carga entre varias instancias sin que nuestros usuarios necesiten conocer la infraestructura que existe detrás.

Además, si el balanceador está configurado para comprobar la salud de nuestras aplicaciones, puede dejar de enviar tráfico a una instancia que no esté funcionando correctamente.

Ya tenemos contenedores, réplicas y balanceo de carga.

Pero todavía nos queda un problema bastante importante.

## ¿Qué ocurre si nuestro servidor deja de funcionar?

Hasta ahora podríamos tener tres, cinco o incluso diez contenedores ejecutándose en una misma máquina.

Sin embargo, todas esas instancias dependen del mismo servidor.

¿Qué ocurre si esa máquina deja de funcionar?

Da igual que tengamos cien contenedores ejecutándose en ella. Si perdemos el servidor, perdemos todos esos contenedores.

Tenemos un Single Point of Failure (SPOF), o punto único de fallo.

Para reducir esta dependencia, podríamos distribuir nuestras aplicaciones entre varias máquinas.

Imaginemos que disponemos de tres servidores:

- Servidor A: ejecuta tres contenedores.
- Servidor B: ejecuta tres contenedores.
- Servidor C: ejecuta tres contenedores.

Si uno de los servidores deja de funcionar, todavía tenemos instancias de nuestra aplicación ejecutándose en los otros dos.

Siempre que el resto de componentes estén disponibles y tengamos suficiente capacidad, nuestros usuarios podrían seguir utilizando la aplicación.

Pero ahora tenemos que gestionar tres máquinas en lugar de una.

Y las cosas empiezan a ponerse interesantes.

## La complejidad de gestionar contenedores

Imaginemos por un momento que trabajamos en una empresa que tiene decenas de aplicaciones, cientos de contenedores y múltiples servidores.

Tenemos aplicaciones frontend, APIs, microservicios, procesos que ejecutan tareas en segundo plano, bases de datos y sistemas de mensajería.

Además, cada aplicación tiene sus propios requisitos de CPU, memoria, configuración y comunicaciones.

- ¿Quién se encarga de decidir en qué servidor se ejecuta cada contenedor?
- ¿Quién comprueba si hay suficientes recursos disponibles?
- ¿Qué ocurre si un contenedor deja de funcionar?
- ¿Y si uno de los servidores desaparece?
- ¿Quién crea los contenedores necesarios en los servidores restantes?
- ¿Cómo desplegamos una nueva versión de una aplicación sin interrumpir el servicio?
- ¿Cómo gestionamos las comunicaciones entre aplicaciones si los contenedores pueden cambiar de máquina y de dirección IP?

Podríamos desarrollar scripts y utilizar diferentes herramientas de automatización para solucionar cada uno de estos problemas.

Pero a medida que nuestra infraestructura crece, gestionar todo esto manualmente resulta cada vez más complicado.

¿Y si existiera una herramienta a la que simplemente pudiéramos decirle cómo queremos que sea nuestra infraestructura de aplicaciones y ella se encargase de mantenerla en ese estado?

## Bienvenidos a Kubernetes

Después de todo este recorrido, creo que estamos en una posición mucho mejor para entender qué es Kubernetes y, sobre todo, por qué existe.

Kubernetes es una plataforma de código abierto para la orquestación de aplicaciones en contenedores.

La palabra orquestación me parece especialmente acertada.

Imaginemos una orquesta en la que cada músico representa uno de nuestros componentes. Cada uno sabe tocar su instrumento, pero necesitamos coordinar a todos ellos para que funcionen como un conjunto.

Kubernetes no desarrolla nuestra aplicación, no ejecuta su lógica de negocio y tampoco construye sus imágenes.

Lo que hace es coordinar la ejecución de nuestras aplicaciones en contenedores sobre un conjunto de máquinas.

Entre otras cosas, nos proporciona mecanismos para:

- Distribuir las cargas de trabajo entre diferentes servidores.
- Mantener el número de réplicas que hemos solicitado.
- Recuperar cargas de trabajo ante determinados fallos.
- Gestionar el acceso y las comunicaciones entre aplicaciones.
- Desplegar nuevas versiones de forma progresiva.
- Gestionar las necesidades de recursos de nuestras aplicaciones.
- Escalar aplicaciones mediante mecanismos manuales o automáticos.

Evidentemente, Kubernetes no hace que nuestra aplicación sea automáticamente escalable, segura o altamente disponible. Seguimos teniendo que diseñarla y configurar nuestra infraestructura correctamente.

Pero nos proporciona una serie de abstracciones y mecanismos que nos ayudan a gestionar toda esta complejidad.

## El estado deseado

Si tuviera que quedarme con un único concepto para empezar a entender Kubernetes, probablemente sería este: Desired State, o estado deseado.

Hasta ahora estábamos acostumbrados a ejecutar comandos para realizar acciones concretas:

- Arranca este contenedor.
- Detén este proceso.
- Crea otra instancia.
- Elimina este contenedor.

Con Kubernetes podemos trabajar de forma declarativa.

En lugar de especificar continuamente las acciones que queremos realizar, describimos el resultado que queremos conseguir.

Por ejemplo:

> Quiero que existan tres réplicas de mi aplicación, utilizando la imagen `mi-aplicacion:1.0`.

Kubernetes dispone de mecanismos que observan el estado real del sistema y trabajan para acercarlo al estado que hemos definido.

Imaginemos las siguientes situaciones:

| Estado deseado | Estado actual | Qué hace Kubernetes |
| --- | --- | --- |
| 3 réplicas | 3 réplicas | No es necesario hacer nada. |
| 3 réplicas | 2 réplicas | Si hemos perdido una instancia gestionada por un Deployment, Kubernetes intentará recuperar el número de réplicas solicitado creando un reemplazo. |
| 3 réplicas | 4 réplicas | Kubernetes ajustará el número de réplicas hasta alcanzar el estado deseado. |

Este proceso continuo de comparar el estado actual con el estado deseado y actuar para acercar ambos estados se conoce como **reconciliación**.

No estamos hablando de una acción que ocurre únicamente cuando desplegamos nuestra aplicación, sino de un mecanismo que continúa funcionando mientras Kubernetes gestiona nuestras cargas de trabajo.

Personalmente, creo que entender esta filosofía facilita muchísimo el aprendizaje posterior de Kubernetes.

## Nuestro primer acercamiento a la arquitectura de Kubernetes

Hasta ahora hemos hablado de servidores, aplicaciones, contenedores y réplicas. Kubernetes introduce una serie de conceptos para representar y gestionar estos elementos.

Vamos a familiarizarnos con algunos de ellos, aunque todavía no vamos a entrar en profundidad.

- **Cluster**: es el conjunto de máquinas y componentes que forman nuestro entorno de Kubernetes.
- **Node**: es una máquina física o virtual que forma parte del clúster y que puede ejecutar nuestras cargas de trabajo si está configurada para ello.
- **Control Plane**: es el conjunto de componentes encargados de gestionar el clúster, tomar decisiones y coordinar su funcionamiento. Aquí nos encontraremos con conceptos como el API Server, el Scheduler, los Controllers y etcd.
- **Pod**: es la unidad desplegable más pequeña de Kubernetes. Un Pod contiene uno o varios contenedores que comparten determinados recursos, entre ellos su entorno de red. Kubernetes no programa directamente contenedores individuales sobre los nodos, sino Pods.
- **Deployment**: nos permite definir cómo queremos desplegar y mantener nuestras aplicaciones, incluyendo el número de réplicas y la imagen de contenedor que queremos utilizar.
- **Service**: los Pods pueden desaparecer, ser reemplazados y cambiar de dirección IP. Un Service nos proporciona un punto de acceso estable a un conjunto de Pods, sin necesidad de conocer individualmente la dirección IP de cada uno de ellos.

Si lo pensamos detenidamente, muchos de estos conceptos están relacionados con problemas que ya hemos visto durante este artículo.

No son simplemente nombres nuevos que tenemos que memorizar para aprobar una certificación.

## ¿Necesitamos Kubernetes para todo?

Rotundamente, no.

Creo que es importante mencionar esto antes de terminar.

Si tenemos una aplicación pequeña que podemos ejecutar perfectamente en un servidor utilizando Docker Compose, quizás introducir Kubernetes no nos aporte suficiente valor como para justificar su complejidad.

Kubernetes también introduce nuevos problemas: mantenimiento del clúster, gestión de versiones, seguridad, observabilidad, redes, almacenamiento y costes operativos.

No por utilizar una tecnología más compleja estamos construyendo necesariamente una arquitectura mejor.

Una parte importante de trabajar en tecnología consiste precisamente en entender qué problemas tenemos y elegir las herramientas adecuadas para resolverlos.

Y para eso, primero tenemos que entender los problemas.

## Conclusiones

Empezamos este artículo ejecutando un simple `npm run dev` o `gradle bootRun` en nuestro ordenador y hemos terminado hablando de aplicaciones distribuidas entre múltiples servidores.

Por el camino hemos pasado por procesos, sistemas operativos, redes, máquinas virtuales, contenedores, escalado, balanceo de carga y disponibilidad.

![El recorrido del artículo, de npm run dev a la orquestación, termina en la punta del iceberg de Kubernetes; bajo el agua quedan Pods, Deployments, Services, Ingress, Gateway API, Helm, Operators y más](../images/kubernetes-iceberg/iceberg-es.png)

Y es precisamente esto lo que me parece tan interesante del mundo de Kubernetes.

Cuando empiezas a tirar del hilo, te das cuenta de que detrás de cada abstracción existe una cantidad enorme de conceptos relacionados con otras áreas de la informática.

De alguna manera, Kubernetes reúne muchas de las cosas que estudiábamos en la universidad y que, en aquel momento, probablemente no éramos capaces de conectar entre sí.

Mi intención con esta serie de artículos no es únicamente aprender a escribir ficheros YAML o memorizar comandos de `kubectl` para aprobar el CKAD.

Quiero entender qué ocurre cuando ejecuto esos comandos, qué problemas resuelven los recursos que estoy creando y qué está sucediendo por debajo de todas esas abstracciones.

En el próximo artículo empezaremos a profundizar en la arquitectura de Kubernetes.

¿Qué ocurre realmente cuando le pedimos a Kubernetes que ejecute una aplicación? ¿Quién recibe esa petición? ¿Quién decide en qué máquina se ejecuta? ¿Quién se encarga finalmente de arrancar el contenedor?

Todavía no hemos creado nuestro primer Pod y ya tenemos un montón de cosas que aprender.

Ahora sí, empieza el iceberg :)

## Fuentes

- Kubernetes: [Overview](https://kubernetes.io/docs/concepts/overview/) y [Controllers](https://kubernetes.io/docs/concepts/architecture/controller/) (estado deseado y bucles de control).
- Kubernetes Blog: [Ingress NGINX Retirement: What You Need to Know](https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/).
- AWS: [Amazon EKS Pricing](https://aws.amazon.com/eks/pricing/) y [ciclo de vida de las versiones de Kubernetes en EKS](https://docs.aws.amazon.com/eks/latest/userguide/kubernetes-versions.html).
- Linux man-pages: [namespaces(7)](https://man7.org/linux/man-pages/man7/namespaces.7.html) y [cgroups(7)](https://man7.org/linux/man-pages/man7/cgroups.7.html).
- Docker: [Port publishing and mapping](https://docs.docker.com/engine/network/port-publishing/).
- Linux Foundation: [Certified Kubernetes Application Developer (CKAD)](https://training.linuxfoundation.org/certification/certified-kubernetes-application-developer-ckad/).
