# LifeOS — Seguridad y privacidad

## Alcance de privacidad
LifeOS es para un grupo pequeño y cerrado. Cada integrante dispone de un espacio privado e independiente. No se habilitará un directorio público, perfiles públicos ni intercambio de datos por defecto.

El repositorio de código y documentación puede ser público por decisión de su propietario. Que el repositorio sea público no significa que los datos de LifeOS, las cuentas de sus integrantes ni sus respaldos sean públicos. Nunca incluir información privada en el repositorio, su historial, incidencias o registros.

## Reglas obligatorias
- No publicar datos personales, datos de uso, respaldos ni información privada de los integrantes.
- No guardar contraseñas, claves API, tokens, secretos ni credenciales en Git, ni siquiera temporalmente: eliminarlos de un archivo no los borra del historial.
- Usar variables de entorno para configuración sensible y mantener archivos locales de secretos fuera del control de versiones.
- Solicitar solo los datos imprescindibles.
- No analizar mensajes ni crear perfiles personales.
- No compartir datos entre cuentas sin una función explícita, consentimiento y controles claros.
- Mantener dependencias actualizadas y revisar vulnerabilidades antes de releases.
- Revisar cambios, historial, archivos de configuración, ejemplos y registros antes de publicar el repositorio.

## Almacenamiento local
- Explicar que los datos locales permanecen en el dispositivo y que borrar datos del navegador puede eliminarlos.
- Proporcionar exportación e importación de respaldos.
- No presentar IndexedDB como cifrado: el almacenamiento local del navegador no equivale a una bóveda segura.
- Evitar registrar contenido personal en logs.

## Sincronización remota (cuando se implemente)
- Autenticación individual.
- Reglas de acceso en servidor que impidan leer o modificar datos de otra cuenta.
- Aplicar políticas de acceso a nivel de fila (RLS) si se usa PostgreSQL/Supabase.
- Validar permisos en servidor; no confiar solo en controles de interfaz.
- Proteger transporte con HTTPS y no exponer claves privilegiadas en el cliente.
- Definir eliminación de cuenta/datos y procedimiento de recuperación.

## Colaboración con asistentes de IA
ChatGPT y Claude pueden ayudar a planificar, revisar y producir cambios. No se deben compartir con ellos credenciales, tokens, datos personales reales ni respaldos con información privada. Usar ejemplos ficticios o datos anonimizados. Revisar todo cambio antes de incorporarlo al repositorio.

## Incidentes
Ante una filtración o acceso indebido: detener la función afectada, revocar credenciales expuestas, evaluar el alcance, corregir la causa y documentar el incidente sin incluir secretos.
