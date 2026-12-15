# LifeOS — Datos y almacenamiento

## Decisión vigente
La primera etapa utiliza almacenamiento local en IndexedDB mediante Dexie. No hay cuentas, backend ni sincronización automática. Cada instalación mantiene su propia base de datos.

## Entidades
- **Task:** id, title, notes opcional, dueDate opcional, priority, completed, createdAt, updatedAt y deletedAt opcional.
- **Habit:** id, name, weekdays, createdAt, updatedAt y deletedAt opcional.
- **HabitEntry:** id, habitId, date, completed, createdAt y updatedAt.
- **CalendarEvent, Goal y preferencias:** pendientes de diseño e implementación.

## Hábitos
- weekdays utiliza los valores de JavaScript: 0 domingo, 1 lunes, ..., 6 sábado.
- La interfaz muestra la semana desde lunes, pero conserva esos valores internos.
- HabitEntry.date usa fecha local YYYY-MM-DD.
- El índice compuesto [habitId+date] evita más de un registro diario por hábito.
- El borrado de un hábito es lógico para conservar la relación con el historial y los respaldos.

## Identificadores y fechas
- UUID para identificadores.
- Instantes de auditoría en ISO 8601 UTC.
- Fechas de día como YYYY-MM-DD, sin convertirlas en instantes UTC.
- Los esquemas validan formato y rangos.

## Versionado
La base local declara DATABASE_VERSION en src/database/db.ts. Toda modificación estructural futura debe incrementar la versión y definir una migración compatible. El respaldo declara schemaVersion independiente.

## Respaldos
- Exportar tareas, hábitos y registros a JSON versionado.
- Validar estructura, fechas, límites y relaciones antes de restaurar.
- Restaurar dentro de una transacción para evitar estados parciales.
- La restauración reemplaza el contenido local después de confirmación explícita.
- La exportación actual no cifra el archivo.
- No guardar respaldos reales en Git ni enviarlos a asistentes.

La experiencia de descarga/guardado debe probarse en iOS.
