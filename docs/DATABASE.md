# LifeOS — Datos y almacenamiento

## Objetivo
Definir cómo se almacenan los datos de forma privada, recuperable y compatible con el funcionamiento offline.

## Principios
- Cada usuario tiene un espacio de datos independiente.
- Guardar solo la información necesaria para las funciones elegidas.
- Preferir identificadores estables y fechas normalizadas.
- Validar datos antes de guardarlos.
- Facilitar exportación, importación y recuperación.
- No compartir datos entre integrantes por defecto.

## Persistencia local
La primera implementación usará IndexedDB, encapsulada detrás de una capa de repositorios. La interfaz no debe manipular directamente las tablas o stores.

## Entidades iniciales (propuesta)
- **Task:** título, descripción opcional, estado, prioridad opcional, fechas y marcas de creación/actualización.
- **CalendarEvent:** título, inicio, fin opcional, descripción opcional y marcas de auditoría.
- **Goal:** título, descripción opcional, estado, fecha objetivo opcional y progreso si corresponde.
- **Habit:** nombre, descripción opcional, configuración de frecuencia y estado.
- **HabitEntry:** referencia a hábito, fecha y registro de cumplimiento.
- **UserPreferences:** preferencias de interfaz y configuración local.

Los campos definitivos se decidirán antes de implementar el esquema. No recopilar datos personales que no sean necesarios.

## Identificadores y fechas
- Usar IDs únicos y estables; UUID es una opción.
- Guardar instantes como timestamps normalizados (UTC) y conservar la zona horaria cuando sea necesaria para interpretar eventos locales.
- Definir explícitamente cómo se manejan tareas sin fecha, eventos de día completo y cambios de horario.

## Respaldo
La exportación debe producir un formato versionado e identificable. La importación debe validar estructura y versión antes de modificar datos. Informar al usuario si una importación reemplaza, combina o duplica registros; no sobrescribir silenciosamente.

## Sincronización futura
Cada registro sincronizable necesitará metadatos adecuados (por ejemplo, createdAt, updatedAt y deletedAt/tombstone). Se debe diseñar una estrategia para conflictos y borrados antes de habilitar sincronización multi-dispositivo.

No incluir credenciales ni tokens en exportaciones. Si se incorporan datos sensibles, revisar el diseño de cifrado y recuperación antes de sincronizarlos.
