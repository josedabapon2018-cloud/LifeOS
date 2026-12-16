# LifeOS — Seguridad y privacidad

## Modelo de privacidad
Cada instalación guarda sus datos localmente. No hay cuentas, backend ni sincronización automática. El repositorio puede ser público; los datos personales y respaldos nunca deben entrar al repositorio, issues, logs ni herramientas de terceros.

## Protección local implementada
- PIN numérico de 8 a 12 dígitos para el bloqueo general al abrir/reabrir la aplicación.
- Al entrar a Notas o Diario se vuelve a solicitar el PIN.
- La clave se deriva con PBKDF2-HMAC-SHA-256 (600.000 iteraciones y sal aleatoria de 16 bytes).
- Notas (título y contenido), entradas del diario (título y contenido) y reflexiones de hábitos se cifran en IndexedDB con AES-256-GCM.
- Cada campo cifrado usa un IV aleatorio de 12 bytes.
- La activación migra los datos privados existentes dentro de una transacción; si falla, la migración se revierte.
- La clave derivada solo se mantiene en memoria mientras la aplicación está desbloqueada.
- Los intentos fallidos tienen una demora progresiva almacenada localmente.

## Límites y recuperación
- Los demás datos de organización (tareas, agenda, objetivos, proyectos y nombres de hábitos) no están cifrados individualmente.
- El bloqueo de sección vuelve a pedir el PIN, pero usa la misma clave maestra que desbloquea la aplicación; no es una segunda clave criptográfica independiente.
- Se genera un código de recuperación aleatorio de alta entropía al configurar el PIN. El código se muestra una sola vez y permite restablecer el PIN y rotar el código.
- El cambio de PIN vuelve a envolver la misma clave de datos; no requiere descifrar y volver a cifrar todos los registros.
- Si se pierden tanto el PIN como el código de recuperación, los campos cifrados no se pueden recuperar desde IndexedDB. Se necesita un respaldo cifrado previo y su contraseña independiente.
- El contador de intentos se guarda en el mismo navegador y no resiste a alguien con acceso técnico al almacenamiento local.
- El navegador o sistema operativo puede eliminar los datos locales.

## Respaldos
- Los respaldos nuevos se cifran con AES-256-GCM.
- La clave se deriva mediante PBKDF2-HMAC-SHA-256 con 310.000 iteraciones y sal aleatoria de 16 bytes.
- Cada archivo usa un IV aleatorio de 12 bytes; AES-GCM detecta manipulación.
- La contraseña del archivo no se guarda en LifeOS. Si se pierde, no se puede recuperar el respaldo.
- Antes de exportar, LifeOS descifra en memoria los campos privados y cifra el archivo completo con la contraseña del respaldo.
- Al restaurar, se descifra y valida el archivo antes de la transacción; si la instalación tiene PIN, los campos privados se vuelven a cifrar con la clave local.
- Los respaldos JSON antiguos siguen siendo importables, pero no están cifrados.

## Reglas obligatorias
- No incluir datos personales, respaldos, claves API, tokens ni secretos en Git.
- No registrar contenido del diario ni notas privadas en logs.
- Usar fixtures ficticios en pruebas.
- No enviar datos personales a servicios externos ni asistentes.
- Validar y revisar dependencias.
- Solicitar persistencia del navegador cuando esté disponible, sin asumir que será concedida.

## Pendiente
- La configuración, recuperación y cambio de PIN muestran el nuevo código en un diálogo que exige confirmar que fue guardado antes de continuar.
- Revisar la seguridad en Safari/iPhone real.
- Revisión independiente de seguridad y pruebas en Safari/iPhone real.
- Triage de las vulnerabilidades transitivas reportadas por npm audit; evitar `npm audit fix --force` sin revisar cambios de versión y compatibilidad.
- Evaluar si se desea cifrar también metadatos como títulos, etiquetas o ubicaciones.
