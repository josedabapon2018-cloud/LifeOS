# LifeOS — Estado del proyecto

Última actualización: 2026-12-16

## Implementado
- [x] PWA, GitHub Pages, Dexie/IndexedDB y persistencia local.
- [x] Tareas con fechas, prioridades, subtareas, dependencias, etiquetas, favoritos, archivo y papelera de 30 días.
- [x] Hábitos con programación semanal, pausa por fecha, historial de 30 días, racha y reflexiones opcionales; agenda con recurrencias.
- [x] Preferencias de tema, tamaño de texto y reducción de movimiento.
- [x] Notas locales con etiquetas, favoritos y archivo; diario por fecha.
- [x] Respaldos manuales JSON v7, compatibles con v1/v2/v3.

## Pendiente
- [x] Plantillas de tareas y búsqueda global de tareas, eventos, notas, hábitos, proyectos y objetivos (el diario queda excluido).
- [x] Historial/calendario de 30 días, reflexiones, racha, pausa y archivo/restauración de hábitos.
- [x] Objetivos/proyectos con creación, edición, progreso derivado, papelera y restauración.
- [x] PIN general y reingreso en Notas/Diario; cifrado AES-GCM de notas, diario y reflexiones de hábitos en IndexedDB.
- [x] Cambio de PIN y código de recuperación rotatorio.
- [x] Respaldo cifrado autenticado con AES-GCM/PBKDF2 y compatibilidad con JSON antiguos.
- [x] Recordatorio manual visible de respaldo cifrado a los 30 días.
- [x] Papelera unificada de tareas, notas, eventos, hábitos, objetivos y proyectos con restauración y purga a 30 días; notas archivadas restaurables.
- [x] Fixtures de migración sintéticos desde IndexedDB v1, v3 y v5 hasta v7, con preservación de registros.
- [x] Primera extracción de listas, navegación y vistas de agenda a componentes reutilizables.
- [ ] Continuar refactor modular de App.tsx y ampliar fixtures a cada frontera de versión.
- [ ] Auditoría de accesibilidad completa, pruebas con VoiceOver y revisión manual de contraste/tamaños táctiles.
- [x] Lockfile reproducible y CI con npm ci.
- [ ] Validación real en iPhone: instalación, persistencia, offline, Archivos, agenda semanal y VoiceOver.
- [ ] Triage de vulnerabilidades transitivas detectadas por npm audit en CI; actualizar solo después de verificar compatibilidad.

No confundir implementación, CI y pruebas reales en iPhone.
