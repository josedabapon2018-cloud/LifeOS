# LifeOS — Roadmap vigente

## Etapa 0 — Preparación
- [x] Auditoría, documentación y pruebas iniciales.
- [x] Lockfile reproducible y npm ci verificado en CI.
- [x] Fixtures de migración v1/v3/v5 hasta v7.
- [x] Primera extracción de componentes reutilizables.
- [ ] Continuar el refactor incremental de App.tsx y cubrir las fronteras v2/v4/v6.

## Etapa 1 — Interfaz
- [x] Inicio, navegación, preferencias y temas.
- [ ] Auditoría de accesibilidad completa, pruebas con VoiceOver y resumen diario ampliado.

## Etapa 2 — Organización
- [x] Subtareas y dependencias con validación de ciclos.
- [x] Etiquetas de tareas, favoritos y archivo.
- [x] Papelera de tareas con retención de 30 días.
- [x] Plantillas de tareas y buscador global con exclusión del diario.

## Etapa 3 — Agenda
- [x] CRUD, recurrencias y vistas Mes/Semana/Día/Próximos.
- [x] Vista semanal horaria de 24 horas y siete días.
- [ ] Validación visual/funcional en iPhone.

## Etapa 4 — Hábitos, objetivos y proyectos
- [x] Seguimiento básico semanal.
- [x] Historial/calendario de 30 días, pausas por fecha, reflexiones, racha y archivo/restauración.
- [x] Objetivos/proyectos con tareas vinculadas, edición, progreso derivado y papelera/restauración.

## Etapa 5 — Notas y diario
- [x] Notas locales con etiquetas, favoritos y archivo.
- [x] Diario local por fecha y respaldo.
- [x] Prompts opcionales y bloqueo con PIN al entrar a Notas/Diario.

## Etapa 6 — Seguridad
- [x] PIN general, reingreso por sección y cifrado de campos privados.
- [x] Cambio de PIN y recuperación con código aleatorio rotatorio.
- [x] Respaldo cifrado autenticado AES-GCM/PBKDF2.
- [x] Recordatorio visible de respaldo cifrado a los 30 días.

## Etapa 7 — Integración
- [x] Fixtures sintéticos v1/v3/v5 y pruebas de integración.
- [ ] Ampliar fixtures a cada frontera de migración y completar auditoría de accesibilidad.
- [ ] Validación real PWA/offline/VoiceOver en iPhone.

## Pendientes de validación técnica
- [ ] Revisar y resolver de forma controlada las vulnerabilidades transitivas reportadas por npm audit; no aplicar actualizaciones mayores automáticas sin comprobar compatibilidad.
- [ ] Validación manual en Safari/iPhone y VoiceOver.

## Fuera del alcance
Backend, cuentas, sincronización automática/en segundo plano, escritorio, funciones sociales y push.
