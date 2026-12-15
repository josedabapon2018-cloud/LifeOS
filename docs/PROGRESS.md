# LifeOS — Estado del proyecto

Última actualización: 2026-12-15

## Estado de la auditoría

- [x] Revisión de la documentación principal.
- [x] Revisión de la interfaz y estilos actuales.
- [x] Revisión del esquema de base de datos y servicios principales.
- [x] Confirmación del CI de main: instalación, tests y build correctos.
- [x] Confirmación del workflow de GitHub Pages: despliegue correcto.
- [ ] Validación completa en iPhone real.

## Implementado en el código auditado

- [x] PWA y despliegue en GitHub Pages.
- [x] Persistencia local Dexie/IndexedDB.
- [x] Crear, editar, completar y eliminar tareas.
- [x] Fechas límite, prioridades, búsqueda y filtros de tareas.
- [x] Exportación JSON y restauración validada/transaccional.
- [x] Crear, editar y eliminar lógicamente hábitos.
- [x] Programación semanal de hábitos.
- [x] Registrar y desmarcar cumplimiento diario.

## Pendiente de desarrollo

- [ ] Refactor incremental de App.tsx y estilos.
- [ ] package-lock.json generado por npm y verificado en CI.
- [ ] Modelos y migraciones de las nuevas entidades.
- [ ] Inicio definitivo y navegación.
- [ ] Temas oscuro, claro y verde.
- [ ] Tareas avanzadas: subtareas, dependencias y plantillas.
- [ ] Agenda con cuatro vistas.
- [ ] Etiquetas, favoritos, archivo y papelera.
- [ ] Buscador global.
- [ ] Historial, reflexiones y estadísticas de hábitos.
- [ ] Objetivos y proyectos.
- [ ] Notas y diario.
- [ ] PIN general e individual.
- [ ] Diseño e implementación de cifrado.
- [ ] Respaldos cifrados y avisos.

## Verificación en iPhone pendiente

- [ ] Instalar desde Safari.
- [ ] Persistencia al cerrar y reabrir.
- [ ] Modo avión.
- [ ] Exportar y restaurar desde Archivos.
- [ ] Cancelación y errores de importación.
- [ ] VoiceOver, contraste y tamaños táctiles.
- [ ] Actualización del service worker.

## Regla de estado

Distinguir siempre entre código implementado, pruebas automatizadas aprobadas y pruebas reales en iPhone. No marcar como verificado lo que no se haya probado.
