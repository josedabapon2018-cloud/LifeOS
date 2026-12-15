# LifeOS — Datos y almacenamiento

## Decisión vigente
La primera etapa utiliza almacenamiento local en IndexedDB mediante Dexie. No hay cuentas, backend ni sincronización automática. Cada instalación mantiene su propia base de datos.

## Entidades iniciales
- **Task:** id, title, notes opcional, dueDate opcional, priority, completed, createdAt, updatedAt y deletedAt opcional.
- **Habit:** id, name, weekdays, createdAt, updatedAt y deletedAt opcional.
- **HabitEntry:** id, habitId, date, completed, createdAt y updatedAt.
- **CalendarEvent, Goal y preferencias:** pendientes de diseño e implementación.

Los esquemas iniciales están en src/domain/schemas.ts. La base Dexie está en src/database/db.ts.

## Identificadores y fechas
- UUID para identificadores.
- Instantes de auditoría en ISO 8601 UTC.
- Fechas de día (por ejemplo, hábitos) como texto YYYY-MM-DD, sin convertirlas en instantes UTC.
- Los esquemas deben validar formato y rangos, no solo presencia de texto.

## Versionado
La base local declara DATABASE_VERSION en src/database/db.ts. Toda modificación estructural futura debe incrementar la versión y definir una migración compatible. El respaldo declara schemaVersion independiente.

## Respaldos
- Exportar tareas, hábitos y registros a JSON versionado.
- Validar la estructura completa antes de restaurar.
- Restaurar dentro de una transacción para evitar estados parciales.
- La restauración actual reemplaza el contenido local después de confirmación explícita.
- La exportación actual no cifra el archivo.
- No guardar respaldos reales en Git ni enviarlos a asistentes.

La experiencia de descarga/guardado debe probarse en iOS; el enlace de descarga del navegador puede no ser suficiente para una experiencia nativa fluida.

## Evolución futura
El diseño evita depender de un servidor, pero no implementa sincronización. Si se aprueba en el futuro, habrá que diseñar identidades de dispositivo, conflictos, borrados y autenticación antes de escribir el sistema remoto.
