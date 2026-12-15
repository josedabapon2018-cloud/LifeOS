# LifeOS — Seguridad y privacidad

## Modelo de privacidad
Cada instalación guarda sus datos localmente. No hay cuentas, backend ni sincronización automática. El repositorio puede ser público; los datos personales y respaldos nunca deben entrar al repositorio, issues, logs ni herramientas de terceros.

## Riesgos conocidos
- IndexedDB no equivale a almacenamiento cifrado.
- Los respaldos JSON actuales no están cifrados.
- El sistema operativo o navegador puede eliminar datos locales.
- Un PIN que solo oculta la interfaz no protege frente al acceso directo al almacenamiento del navegador.

## Reglas obligatorias
- No incluir datos personales, respaldos, claves API, tokens ni secretos en Git.
- No registrar contenido del diario ni notas privadas en logs.
- Usar fixtures ficticios en pruebas.
- No enviar datos personales a servicios externos ni asistentes.
- Validar y revisar dependencias.
- Solicitar persistencia del navegador cuando esté disponible, sin asumir que será concedida.

## Diseño de protección

La protección general y por sección se implementará con PIN. Antes de codificar se debe especificar:
1. Derivación de clave mediante API criptográfica estándar y sal aleatoria.
2. Cifrado autenticado (por ejemplo, AES-GCM) con IV único por operación.
3. Qué entidades/campos se cifran y cómo se gestionan índices y búsqueda.
4. Cómo se desbloquean secciones sin filtrar contenido en widgets, buscador, notificaciones ni vistas previas.
5. Qué ocurre al olvidar el PIN y qué opciones de recuperación existen.
6. Cómo cambiar el PIN y migrar los datos sin pérdida.

No almacenar el PIN ni claves derivadas en texto plano. No inventar criptografía propia. El PIN por sí solo puede tener baja entropía; se requiere derivación de clave con parámetros versionados y limitación de intentos apropiada al modelo de amenaza.

## Respaldos

El respaldo cifrado debe usar cifrado autenticado, sal e IV aleatorios, parámetros/versiones incluidos y validación antes de restaurar. Contraseña incorrecta o archivo manipulado no debe alterar la base local. Mantener compatibilidad explícita con respaldos antiguos sin cifrar y advertirlo claramente.

## Restauración

Validar el archivo completo antes de abrir la transacción de reemplazo. Confirmar con el usuario. La operación debe ser atómica; cualquier error debe dejar los datos actuales intactos.

## Pruebas
Usar datos ficticios. Probar PIN incorrecto, archivo alterado, contraseña incorrecta, pérdida de clave, bloqueo, cierre/reapertura y actualización de esquema. No declarar cifrado hasta que las pruebas lo demuestren.
