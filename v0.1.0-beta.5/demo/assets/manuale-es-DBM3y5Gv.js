var e=`Wolmuti Backup guarda copias de tus archivos en un disco externo, un NAS o una carpeta de red, y te permite recuperarlos: un solo documento o todo. Funciona en Windows, macOS y Linux, en italiano, inglés, francés, portugués y español.
> Esta es una versión **BETA gratuita**: puede contener errores. Mientras esté en beta, ten siempre también otra copia de tus datos, hecha con otra herramienta.
## 1. Instalar o usar sin instalar
### Versión para instalar
- **Windows 10 y 11**: abre el archivo \`x64_setup.exe\` si el procesador es Intel o AMD, \`arm64_setup.exe\` si es ARM. Lo encuentras en Configuración de Windows, Sistema, Información. Si aparece «Windows protegió su PC», pulsa Más información y luego Ejecutar de todas formas: el programa todavía no está firmado digitalmente.
- **Linux**: \`sudo apt install ./nombre-del-archivo.deb\` en Ubuntu, Debian y Mint; \`sudo dnf install ./nombre-del-archivo.rpm\` en Fedora. Los archivos son \`x64\` para Intel y AMD, \`arm64\` para ARM.
- **macOS 11 o posterior**, Apple Silicon e Intel: abre el archivo \`.dmg\` y arrastra Wolmuti Backup a Aplicaciones, luego ábrelo desde ahí.
La primera vez macOS puede bloquear el programa, porque todavía no está firmado digitalmente. Intenta abrirlo una vez, luego ve a Ajustes del Sistema, Privacidad y seguridad, baja hasta el final y pulsa **Abrir igualmente**. Solo hace falta la primera vez.
### Versión portátil
No se instala y guarda sus datos en la carpeta \`Universal Backup - dati\`, junto al programa. Es cómoda en una memoria USB.
- **Windows**: extrae el zip en una carpeta y abre \`Wolmuti Backup portable.exe\`. Deja juntos todos los archivos de la carpeta.
- **Linux**: haz ejecutable el archivo AppImage (Propiedades, Permisos) y ábrelo.
### Si tenías Universal Backup
Hasta la versión 0.1.0-beta.4 el programa se llamaba Universal Backup. Los ajustes, las contraseñas y las copias se quedan donde están y las copias programadas continúan.
- **Windows y Linux**: instala esta versión, el programa con el nombre antiguo se quita solo.
- **macOS**: después de copiar Wolmuti Backup en Aplicaciones, cierra el antiguo Universal Backup y muévelo a la Papelera.
- **Versión portátil**: cierra el programa y pon el archivo nuevo en la misma carpeta que el antiguo.
### Permiso para leer todos los archivos (Mac)
macOS protege algunas carpetas, como Mail, Mensajes y Safari. Para guardarlas abre Ajustes del Sistema, Privacidad y seguridad, **Acceso total al disco** y activa Wolmuti Backup; si no está en la lista añádelo con el botón +. En el programa, en Ajustes, hay un botón que te lleva allí. Sin este permiso la copia se salta esas carpetas y las indica en los avisos. Después de una actualización del programa puede hacer falta quitar el permiso y volver a darlo.
### Primer inicio
El programa se abre en el idioma del ordenador, si es uno de los cinco disponibles; si no, en inglés. Puedes cambiarlo ahí o en Ajustes. Lee y acepta las condiciones de la beta: si cambian, el programa te las vuelve a mostrar.
### Tema claro y oscuro
En **Ajustes**, **Aspecto**, elige el tema claro, el oscuro o el del ordenador.
## 2. Crear una copia
Pulsa **Nueva copia** y rellena tres partes: qué guardar, dónde y cómo, cuándo.
![Creación de una copia](lavori/nuovo 1000x1210)
### Qué guardar
- **Carpetas y archivos**: eliges tú qué copiar y puedes recuperar incluso un solo archivo. Es la opción adecuada para documentos y fotos.
- **Ordenador completo**: todos los discos, con sistema, programas y ajustes. Sirve para volver a empezar desde cero, incluso en un disco nuevo.
- **Discos o particiones**: marca uno o más discos enteros, o solo las particiones que te interesan.
![Copia del ordenador completo](lavori/nuovo?origine=computer 1000x690)
Con **Ordenador completo** queda activa la casilla **Excluir los dispositivos conectados después**: las memorias y los discos que conectes después de crear la copia no se copian. Para añadir uno abre Editar y pulsa Incluir. Si quitas la marca, cada copia incluye todo lo que encuentra conectado. El disco que contiene las copias siempre queda excluido.
También de estas copias puedes recuperar un solo archivo o una carpeta: mira el capítulo 4.
En **Mac** se guardan carpetas y archivos: para copiar todo lo tuyo añade la carpeta de inicio, la que lleva tu nombre de usuario. macOS no permite a los programas copiar y volver a poner el disco del sistema. Los archivos se guardan con fechas, permisos y enlaces, pero sin las etiquetas de colores del Finder.
Para elegir discos enteros el programa debe abrirse como administrador; después las copias programadas las ejecuta el servicio. En Windows puedes seguir usando el ordenador durante la copia; en Linux, para el disco del sistema, arranca desde la ISO. La primera copia lee todo el disco, incluido el espacio libre, y puede tardar horas.
### Carpetas y archivos
Añade carpetas enteras o archivos sueltos. En **Excluir** escribe lo que no necesitas, uno por línea: \`*.tmp\` excluye todos los archivos con esa extensión, \`node_modules\` todas las carpetas con ese nombre.
En Windows puedes copiar también los archivos abiertos, por ejemplo el archivo de Outlook: activa la opción de copia shadow. Funciona con el servicio activo, o con el programa abierto como administrador.
### Dónde
Si el destino es un NAS o una carpeta de red, en Windows escribe también el usuario y la contraseña: el servicio los necesita para llegar a ella cuando nadie ha iniciado sesión.
Elige un disco distinto del disco del ordenador. Mejor aún, dos copias: una en un disco que mantienes desconectado y otra en otro lugar.
### Qué tipo elegir
- **Completa**: copia todo cada vez. Sencilla, pero ocupa mucho espacio.
- **Incremental**: copia solo lo que ha cambiado desde la última copia. Es la más rápida y sirve casi siempre.
- **Diferencial**: copia lo que ha cambiado desde la última completa. Ocupa más, pero para restaurar bastan dos copias.
La primera copia siempre es completa. Con «Repetir una completa cada» decides después de cuántas copias repetirla; con «Completas que conservar», cuántas guardar. Las más antiguas se eliminan junto con las copias que dependen de ellas.
### Copias cifradas
Con **Cifrar la copia con una contraseña** los datos, los nombres de los archivos y el índice se cifran (AES-256) antes de escribirse. Se elige al crear la copia.
> Sin la contraseña nadie puede recuperar los datos, ni siquiera Wolmuti. Anótala fuera del ordenador.
### Copias inmutables
Con **Copias inmutables** cada copia no se puede modificar ni eliminar durante los días que elijas: el programa no la toca y pide al sistema operativo que bloquee sus archivos. Es una defensa más contra errores y virus. Un administrador del ordenador puede quitar el bloqueo de todos modos, y algunos discos (por ejemplo FAT32 y exFAT) no lo admiten: ten también una copia en un disco desconectado.
### Cuándo
Elige cada cuánto ejecutar la copia: cada tantos minutos (al menos 5), cada tantas horas, cada día, los días que quieras o cada mes. Si a esa hora el ordenador está apagado, empieza en cuanto sea posible. Si el disco no está conectado, lo intenta de nuevo al cabo de una hora.
### El servicio siempre activo
Cuando guardas la primera copia programada el programa activa un **servicio** que arranca con el ordenador y ejecuta las copias incluso con el programa cerrado.
- **Windows**: aparece la petición de permiso de Windows, pulsa Sí. Las copias empiezan aunque nadie haya iniciado sesión. Windows vuelve a pedir el permiso cuando cambias qué guardar, dónde o qué comandos ejecutar: el servicio ejecuta solo lo que has autorizado.
- **Linux**: el servicio arranca al encender, si el sistema lo permite; si no, después de iniciar sesión.
- **macOS**: el servicio arranca cuando inicias sesión. macOS puede mostrar el aviso «Ítems en segundo plano añadidos»: es él.
- **Versión portátil**: no tiene servicio. Las copias empiezan mientras el programa siga abierto, aunque sea solo como icono.
El estado del servicio está en **Ajustes**, donde también puedes desactivarlo.
![Servicio y cierre de la ventana](impostazioni 1000x760)
### Cerrar la ventana
Con la X la ventana se cierra pero el programa sigue activo. En Windows encuentras su icono junto a la hora, abajo a la derecha (si no lo ves pulsa la flecha ^); en Mac en la barra de menús; en Linux en el panel, si tu entorno muestra los iconos. Con un clic se vuelve a abrir la ventana; con el botón derecho puedes ejecutar una copia o salir. Si prefieres que la X cierre de verdad el programa, cámbialo en Ajustes.
## 3. Controlar las copias
![La página Inicio](- 1000x700)
**Inicio** dice enseguida si todo va bien. Las barritas muestran las últimas copias: verde correcta, amarillo con avisos, rojo fallida. En **Registro** encuentras el detalle de cada operación.
Si más de la mitad de los archivos cambia de golpe el programa te avisa: podría ser un virus que cifra los archivos. En ese caso, durante 30 días no elimina las copias antiguas.
## 4. Restaurar los archivos
![Restauración de archivos sueltos](ripristino?archivio=E:%5CBackup%5C{PC}%5C{DOC} 1050x720)
1. Abre **Restauración** y elige la copia, o pulsa **Abrir desde un disco** para una copia hecha en otro ordenador.
2. A la izquierda elige la fecha.
3. Entra en las carpetas o busca un archivo por su nombre, luego marca lo que necesitas. Si no marcas nada, restauras todo.
4. Elige si volver a poner los archivos en su sitio o en otra carpeta, y qué hacer si ya existen. «Conservar los dos» es la opción más segura.
5. Pulsa **Restaurar**.
### Un archivo de una copia de discos
![Un archivo de una copia del ordenador completo](ripristino?archivio=E:%5CBackup%5CPC%5CComputer 1050x900 dentro=1)
1. En **Restauración** elige la copia de «Ordenador completo» o de discos, y la fecha.
2. Haz clic en el nombre del disco, luego en la partición, y abre las carpetas como harías en el ordenador. En Windows tus archivos suelen estar en Users, en la carpeta con tu nombre. También puedes buscar un archivo por su nombre: la búsqueda empieza en la carpeta abierta.
3. Marca archivos y carpetas, pulsa **Restaurar** y elige dónde ponerlos.
Funciona con los discos de Windows (NTFS), de Linux (ext4), memorias y discos externos (FAT y exFAT), y desde cualquier ordenador. No se pueden explorar las particiones cifradas (BitLocker, LUKS) ni otros formatos: esos se restauran enteros. Quedan fuera los pocos archivos que Windows cifra o compacta a su manera, como algunos archivos del sistema: el programa los indica en los avisos.
### Comprobar una copia
**Comprobar que esté íntegra** vuelve a leer toda la copia y comprueba que no esté dañada.
## 5. Emergencia: volver a empezar desde cero
Cuando un ordenador se rompe, lo roban o lo ataca un virus, la página **Emergencia** tiene lo necesario para volver a empezar.
![Emergencia](disaster 1000x1000)
### Kit de emergencia
Crea una carpeta con el programa listo para usar, la ficha del ordenador (discos, red, programas instalados) y las instrucciones. Ponla en una memoria USB y guárdala lejos del ordenador. La contraseña de la copia no está en el kit: guárdala aparte.
### Copia del ordenador completo
Pulsa **Crear copia del ordenador completo**: es una copia como las demás, así que se puede programar, cifrar y hacer inmutable. Para restaurarla se arranca el ordenador desde la ISO.
En Windows encuentras también, como alternativa, la imagen creada con la herramienta de Windows. Se restaura desde su entorno de recuperación: Solucionar problemas, Recuperación de imagen del sistema.
En **Mac** el sistema se reinstala desde Recuperación de macOS: mantén pulsado el botón de encendido, o Comando-R en los Mac Intel. Luego abre el kit de emergencia y restaura tus archivos.
### ISO de arranque
Es un sistema completo con Wolmuti Backup, que funciona aunque el ordenador ya no arranque. Hace falta un PC Intel o AMD de 64 bits.
1. Escribe el archivo ISO en una memoria de al menos 2 GB con Rufus o balenaEtcher. El contenido de la memoria se borra.
2. Enciende el ordenador y elige la memoria en el menú de arranque (normalmente F12, F11, F9 o Esc), luego el idioma.
3. Conecta el disco de las copias: en las ventanas de selección lo encuentras a la izquierda, en «Discos». Para un NAS usa el botón «Carpeta de red» de la barra inferior.
4. **Para guardar todo el ordenador**: nueva copia, «Ordenador completo».
5. **Para restaurarlo**: Restauración, Abrir desde un disco, elige la fecha, marca el disco o la partición que quieres restaurar y pulsa **Borrar y escribir aquí** junto al destino. Con varios discos repite para cada uno. El destino debe ser al menos tan grande como el original.
> Escribir una imagen en un disco borra todo su contenido. Comprueba bien qué disco eliges.
## 6. Clonar un disco
Con **Clonar disco** copias un disco entero en otro, incluso entre dos discos USB, sin pasar por una copia de seguridad. Sirve para tener un disco de reserva listo para arrancar, o para pasar a un disco nuevo. En Mac no está disponible.
![Clonación de un disco](clona 1000x1150 clona=1)
1. Conecta el disco donde crear la copia. En Windows abre el programa como administrador: puedes clonar incluso el disco de Windows mientras lo usas. Para el disco del sistema de un PC Linux arranca el ordenador desde la ISO.
2. Elige el disco que quieres copiar y aquel donde crear la copia. El segundo puede ser más pequeño, si caben las particiones; si es más grande, el espacio de más queda libre y lo asignas después con Administración de discos.
3. Indica cómo usarás la copia: conectada a un puerto USB, o montada dentro del ordenador en lugar del disco actual.
4. Pulsa **Borrar y clonar**. Al final la copia se vuelve a leer y se compara con el original.
> El contenido del disco donde creas la copia se borra. Comprueba su nombre y tamaño antes de confirmar.
### Arrancar la copia
Enciende el ordenador pulsando la tecla del menú de arranque (a menudo F12, F11, F9 o Esc) y elige el disco USB. El primer arranque puede ser más lento. Mejor un SSD externo: desde una memoria el sistema es muy lento.
- **Windows**: la copia recibe identificadores propios, así que el original puede seguir conectado.
- **Linux, discos cifrados o formatos que el programa no conoce**: los identificadores siguen siendo iguales. Desconecta el original antes de arrancar la copia.
- **BitLocker**: clona desde el programa abierto en Windows; la copia no estará cifrada, puedes volver a activar BitLocker después. Si clonas desde la ISO el disco sigue cifrado y puede no arrancar por USB.
Windows y algunos programas pueden pedir de nuevo la activación, sobre todo en otro ordenador.
## 7. Avisos por correo
![Ajustes del servidor de correo](impostazioni 1000x620 vai=notifiche)
Escribe los datos del servidor SMTP de tu buzón y pulsa **Enviar correo de prueba**: los guarda y envía un mensaje. Los valores más comunes son el puerto 587 con STARTTLS o el 465 con SSL/TLS. Con Gmail y Outlook hace falta una «contraseña de aplicación», creada en los ajustes de seguridad de la cuenta.
Las contraseñas que escribes en el programa se guardan cifradas.
Para cada copia elige si recibir siempre el correo, solo en caso de problemas o nunca.
## 8. Actualizaciones
El programa comprueba si hay una versión nueva y te lo indica arriba. Pulsa **Actualizar ahora**: descarga el paquete, comprueba su firma, lo instala y se reinicia. Con los paquetes .deb y .rpm se abre la página de descarga. También puedes comprobarlo en Ajustes, donde encuentras las **Novedades**. La actualización no es obligatoria y conserva los ajustes y las copias. Las versiones anteriores se pueden seguir descargando desde el sitio.
### Desinstalar
- **Windows**: Configuración de Windows, Aplicaciones, Aplicaciones instaladas, Wolmuti Backup. Se te pregunta si quieres borrar también los datos del programa.
- **macOS y Linux**: en el programa abre Ajustes, **Desinstalar**, y pulsa **Preparar la desinstalación**: apaga el servicio y, si quieres, borra los ajustes y las contraseñas. Luego mueve el programa a la Papelera, o usa \`sudo apt remove wolmuti-backup\` o \`sudo dnf remove wolmuti-backup\`.
- **Versión portátil**: cierra el programa y borra su carpeta.
Las copias ya hechas se quedan donde están.
## 9. Privacidad y asistencia
Tus archivos nunca se envían a Wolmuti. En cada instalación o actualización se envía un mensaje anónimo (versión, sistema, idioma, país configurado), que puedes desactivar en Ajustes.
Para problemas, opiniones o ideas usa **Asistencia** en el programa, o escribe a support@wolmuti.com. Antes de enviar puedes pulsar **Ver lo que envío**; el registro de errores solo se envía si marcas la casilla. Para un problema de seguridad pon «Seguridad» en el asunto. En **Guía y vídeos** encuentras este manual, también sin internet. Sitio: wolmuti.com.
### Marcas y componentes
Los nombres de otros productos se citan solo para indicar la compatibilidad y pertenecen a sus respectivos titulares. Wolmuti no está vinculada a ellos ni aprobada por ellos.
El programa usa componentes de otros autores: la lista con las licencias está en **Asistencia**, **Información**.
`;export{e as default};