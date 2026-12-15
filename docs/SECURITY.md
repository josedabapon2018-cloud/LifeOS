# LifeOS — Seguridad y privacidad

## Modelo de privacidad
Cada instalación guarda sus datos localmente. No hay cuentas, backend ni sincronización automática. El repositorio puede ser público; los datos personales y respaldos nunca deben entrar al repositorio, issues, logs ni herramientas de terceros.

## Estado implementado
- Los respaldos nuevos se cifran con AES-256-GCM.
- La clave se deriva de una contraseña mediante PBKDF2-HMAC-SHA-256 con 310.000 iteraciones y sal aleatoria de 16 bytes.
- Cada respaldo usa un IV aleatorio de 12 bytes; la autenticación AES-GCM detecta manipulación.
- La versión del formato, KDF e iteraciones viajan dentro del sobre cifrado.
- La restauración descifra y valida el respaldo completo antes de abrir la transacción de reemplazo.
- Se mantiene importación explícita de respaldos JSON antiguos sin cifrar.
- La contraseña no se guarda en la aplicación. Si se pierde, no se puede recuperar el contenido del respaldo cifrado.

## Riesgos y pendientes
- IndexedDB todavía almacena los datos locales sin cifrado.
- No está implementado el PIN general ni el bloqueo por sección.
- Un PIN que solo oculta la interfaz no protege frente al acceso directo al almacenamiento del navegador.
- El sistema operativo o navegador puede eliminar datos locales.

## Reglas obligatorias
- No incluir datos personales, respaldos, claves API, tokens ni secretos en Git.
- No registrar contenido del diario ni notas privadas en logs.
- Usar fixtures ficticios en pruebas.
- No enviar datos personales a servicios externos ni asistentes.
- Validar y revisar dependencias.
- Solicitar persistencia del navegador cuando esté disponible, sin asumir que será concedida.

## Diseño de protección local pendiente
La protección general y por sección se implementará con PIN y cifrado de campos privados. Antes de declararla terminada se requiere:
1. Derivación de clave mediante API criptográfica estándar y sal aleatoria.
2. Cifrado autenticado con IV único por operación.
3. Migración transaccional de contenido existente.
4. Desbloqueo de secciones sin filtrar contenido en búsqueda ni vistas previas.
5. Política clara al olvidar PIN y opciones de recuperación.
6. Cambio de PIN y migración sin pérdida.

No almacenar el PIN ni claves derivadas en texto plano. El PIN por sí solo puede tener baja entropía; se requiere derivación versionada y limitación de intentos.

## Pruebas
Usar datos ficticios. Probar contraseña incorrecta, archivo alterado, pérdida de contraseña, restauración transaccional y compatibilidad de formatos antiguos. No declarar cifrado de IndexedDB hasta que las pruebas lo demuestren.
