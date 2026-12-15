# LifeOS — Datos y almacenamiento

## Estado vigente

Dexie sobre IndexedDB local. No hay backend, cuentas ni sincronización automática. Los datos de cada instalación son independientes.

## Entidades existentes

- **Task:** tarea, fecha límite, prioridad, subtarea, dependencias, etiquetas, favorito, archivo, estado y metadatos de auditoría.
- **Habit:** nombre, días programados, pausa/archivo y metadatos.
- **HabitEntry:** registro diario con cumplimiento y reflexión opcional.
- **HabitEntry:** registro por hábito y fecha, con índice compuesto [habitId+date].
- **Goal / Project:** objetivos y proyectos locales; el avance de cada proyecto se calcula a partir de sus tareas activas completadas.

Los esquemas exactos implementados en `src/domain/` y `src/database/` son la fuente de verdad del código actual.

## Modelo objetivo

| Entidad | Propósito |
|---|---|
| Task | Tareas, subtareas y dependencias |
| Habit | Definición de hábitos |
| HabitEntry | Historial diario |
| CalendarEvent | Eventos con hora opcional |
| Goal | Objetivos persistentes con fecha objetivo. |
| Project | Proyectos vinculados a objetivos; progreso derivado de tareas. |
| Note | Notas |
| JournalEntry | Diario privado |
| Tag | Etiquetas compartidas |
| Template | Plantillas de tareas reutilizables. |
| UserPreference | Apariencia y preferencias |
| SecuritySettings | Parámetros de protección, nunca secretos en claro |
| BackupMetadata | Metadatos locales del último respaldo |

Este modelo es objetivo, no una afirmación de que todas las tablas ya existan. Antes de implementarlo se revisarán cardinalidades, índices y reglas de borrado.

## Fechas e identificadores

- UUID para identificadores.
- Timestamps de creación/modificación en UTC.
- Fechas de día en formato local YYYY-MM-DD.
- Los hábitos usan los valores JavaScript 0 domingo a 6 sábado; la interfaz presenta lunes primero.

## Migraciones

Toda modificación estructural incrementa la versión Dexie y define una migración compatible. Las migraciones deben:
1. Preservar tareas, hábitos y registros existentes.
2. Ser deterministas e idempotentes cuando sea posible.
3. Tener pruebas con fixtures de la versión anterior.
4. Evitar limpiar la base como estrategia de actualización.

## Respaldos

El formato JSON tendrá una versión propia, validación completa y restauración transaccional. La exportación actual no está cifrada. El cifrado de respaldo debe usar criptografía autenticada y parámetros versionados; nunca implementar cifrado casero.

La restauración requiere confirmación explícita y no debe modificar la base si la validación falla.
