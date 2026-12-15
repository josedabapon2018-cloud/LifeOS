# LifeOS — Roadmap

## Propósito
Administrador personal tradicional para un grupo pequeño y cerrado. Cada integrante utiliza su propia instalación y mantiene sus datos independientes.

## Principios
- Exclusivamente iPhone, como PWA instalable desde Safari.
- Costo objetivo: $0.
- Offline-first y almacenamiento local.
- Respaldos manuales; sin cuentas, backend ni sincronización automática.
- Diseño Dark Premium, español y semana desde lunes.
- Cambios pequeños, revisables y documentados.

## Etapa 1 — Fundamentos y publicación
- [x] Crear estructura React, TypeScript y Vite.
- [x] Configurar PWA y despliegue en GitHub Pages.
- [x] Publicar primera versión.
- [ ] Generar y versionar package-lock.json.
- [ ] Validar instalación, persistencia y modo offline en iPhone real.

## Etapa 2 — Tareas y recuperación
- [x] Crear, completar, editar y eliminar tareas.
- [x] Añadir fechas límite, prioridades, búsqueda y filtros.
- [x] Validar fechas y consistencia de respaldos.
- [x] Restaurar respaldos dentro de una transacción.
- [x] Integrar hoja de compartir de iOS cuando esté disponible.
- [ ] Probar respaldos en iPhone real.
- [ ] Diseñar cifrado opcional.

## Etapa 3 — Hábitos
- [x] Crear, editar y eliminar hábitos.
- [x] Definir frecuencia por días de la semana.
- [x] Registrar cumplimiento diario y permitir desmarcarlo.
- [ ] Vista de historial semanal/mensual.
- [ ] Resumen de consistencia sin métricas engañosas.

## Etapa 4 — Agenda y objetivos
- [ ] Diseñar eventos con fecha local, horario opcional y notas.
- [ ] Implementar vistas de agenda por día y semana.
- [ ] Diseñar objetivos y pasos asociados.
- [ ] Conectar agenda y objetivos con la pantalla de inicio sin convertirla en un hub.

## Etapa 5 — Calidad
- [ ] Pruebas de servicios y persistencia IndexedDB.
- [ ] Generar lockfile y revisar dependencias.
- [ ] Revisar accesibilidad y VoiceOver.
- [ ] Probar offline, instalación, actualización y persistencia en iPhone.
- [ ] Documentar recuperación y límites de almacenamiento.

## Fuera del alcance actual
- Sincronización automática, backend y cuentas.
- Aplicación de escritorio.
- Recordatorios push.
- Funciones sociales o publicación como producto comercial.

Cualquier incorporación futura requiere una decisión explícita nueva.
