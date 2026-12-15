# LifeOS — Estado del proyecto

Última actualización: 2026-12-15

## Estado general
**Fase actual:** app publicada en GitHub Pages. Tareas y seguimiento básico de hábitos están implementados en el repositorio. El build y las pruebas pasan en CI para la versión anterior; esta nueva iteración debe superar su propio CI. Falta validación en iPhone real.

## Implementado en el repositorio
- [x] PWA publicada en GitHub Pages.
- [x] Almacenamiento local con Dexie/IndexedDB.
- [x] Crear, completar, editar y eliminar tareas.
- [x] Fechas límite, prioridades, búsqueda y filtros de tareas.
- [x] Respaldos JSON con validación, límites y restauración transaccional.
- [x] Crear, editar y eliminar hábitos.
- [x] Programar hábitos por días de la semana.
- [x] Registrar y desmarcar cumplimiento diario.
- [x] Mantener historial de hábitos al eliminarlos lógicamente.
- [x] Validar frecuencias sin días duplicados.

## Verificado automáticamente
- [x] CI de la versión anterior: pruebas y build correctos.
- [ ] CI de la iteración de hábitos.
- [ ] Pruebas de integración para servicios de tareas, hábitos e IndexedDB.

## Pendiente de verificación en iPhone real
- [ ] Instalar desde Safari y añadir a pantalla de inicio.
- [ ] Probar persistencia al cerrar y abrir la PWA.
- [ ] Probar modo avión y navegación offline.
- [ ] Probar exportación con hoja de compartir / Guardar en Archivos.
- [ ] Probar restauración y cancelación de importación.
- [ ] Revisar contraste, tamaños táctiles y VoiceOver.
- [ ] Confirmar actualización del service worker.

## Pendiente de desarrollo
- [ ] Agenda y eventos.
- [ ] Objetivos.
- [ ] Vista de historial y estadísticas de hábitos.
- [ ] Pruebas de integración de IndexedDB y respaldos.
- [ ] Generar package-lock.json.
- [ ] Evaluar cifrado opcional de respaldos.

## Regla de avance
Distinguir entre implementado, probado automáticamente y probado en iPhone real. No marcar una función como estable solo porque compila.
