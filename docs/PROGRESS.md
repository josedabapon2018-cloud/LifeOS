# LifeOS — Estado del proyecto

Última actualización: 2026-12-15

## Verificación
- [x] CI de main: tests y build correctos tras PR #9.
- [ ] Validación completa en iPhone real.
- [ ] Lockfile reproducible generado por npm; pendiente por limitación del entorno sin acceso al registry.

## Implementado
- [x] PWA, GitHub Pages y persistencia local Dexie/IndexedDB.
- [x] Tareas básicas: CRUD, fechas, prioridades, búsqueda y filtros.
- [x] Hábitos básicos: CRUD, programación semanal y registro diario.
- [x] Respaldos JSON validados y restauración transaccional.
- [x] Agenda: CRUD, vistas mes/semana/día/próximos, recurrencias y migración Dexie v2.
- [x] Preferencias persistentes de tema, tamaño de texto y reducción de movimiento.

## Pendiente
- [ ] Subtareas, dependencias, etiquetas, favoritos, archivo, papelera de 30 días y plantillas.
- [ ] Historial, reflexiones y estadísticas de hábitos.
- [ ] Objetivos, proyectos y progreso derivado.
- [ ] Notas y diario.
- [ ] PIN general/por sección, recuperación y cifrado.
- [ ] Respaldos cifrados autenticados y avisos de respaldo.
- [ ] Refactor incremental de App.tsx y fixtures de migración.
- [ ] Accesibilidad completa y pruebas reales en iPhone.

## Verificación en iPhone pendiente
- [ ] Instalar desde Safari; persistencia al cerrar/reabrir y modo avión.
- [ ] Exportar/restaurar desde Archivos.
- [ ] VoiceOver, contraste, tamaños táctiles y actualización del service worker.

No confundir implementación, CI automatizado y pruebas reales en iPhone.
