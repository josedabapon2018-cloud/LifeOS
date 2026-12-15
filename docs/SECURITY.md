# LifeOS — Seguridad y privacidad

## Alcance
LifeOS está pensado para un grupo pequeño y cerrado. Cada instalación guarda sus datos localmente en el dispositivo de su integrante. No hay cuentas, backend, administrador central ni sincronización automática en la etapa actual.

El repositorio de código y documentación es público por decisión del propietario. Eso no hace públicos los datos de LifeOS. Nunca incluir datos personales, respaldos, credenciales o información privada en el repositorio, su historial, incidencias o registros.

## Reglas obligatorias
- No publicar datos personales, datos de uso ni respaldos.
- No guardar contraseñas, claves API, tokens ni secretos en Git, ni siquiera temporalmente.
- No analizar mensajes ni crear perfiles personales.
- No compartir datos entre integrantes.
- No registrar contenido personal en logs.
- Revisar dependencias y cambios antes de publicar versiones.
- Usar datos ficticios o anonimizados en pruebas y ejemplos.

## Almacenamiento local
- IndexedDB no equivale a almacenamiento cifrado.
- El navegador o el sistema operativo pueden eliminar datos locales en determinadas circunstancias.
- Solicitar persistencia cuando el navegador lo permita, sin depender de que sea concedida.
- Recomendar respaldos manuales periódicos.
- Los archivos de respaldo actuales son JSON sin cifrado. Cualquier persona que acceda al archivo puede leer su contenido.
- No enviar respaldos a servicios externos ni asistentes de IA.

## Restauración
Validar el archivo completo antes de modificar la base. Ejecutar la restauración en una transacción y solicitar confirmación antes de reemplazar los datos existentes. Un archivo inválido no debe alterar la base actual.

## Colaboración con asistentes
No compartir credenciales, datos reales, respaldos ni información privada. Revisar los cambios generados antes de integrarlos.

## Incidentes
Ante una pérdida o exposición de datos, detener la función afectada, evaluar el alcance, corregir la causa y documentar el incidente sin incluir información privada.
