# LifeOS — Estado del proyecto

Última actualización: 2026-12-15

## Estado general
**Fase actual:** primera versión publicada en GitHub Pages. La app tiene almacenamiento local y un flujo inicial de tareas. La publicación y el build de CI están verificados; todavía falta validación en un iPhone real.

## Implementado en el repositorio
- [x] Repositorio público de código y documentación, sin datos personales.
- [x] Propósito personal y alcance cerrado definidos.
- [x] Decisión de uso exclusivo en iPhone.
- [x] Almacenamiento local y respaldos manuales, sin cuentas ni sincronización.
- [x] Estructura React + TypeScript + Vite.
- [x] Configuración PWA y despliegue automático en GitHub Pages.
- [x] Interfaz móvil con Inicio, Tareas, Agenda, Hábitos y Configuración.
- [x] Crear, completar, editar y eliminar tareas.
- [x] Fechas límite, prioridades, búsqueda y filtros de tareas.
- [x] Persistencia de tareas con Dexie/IndexedDB.
- [x] Validación de esquemas con Zod.
- [x] Exportación JSON y restauración transaccional.
- [x] Validación de fechas reales, límites de tamaño y relaciones entre registros del respaldo.

## Verificado automáticamente
- [x] CI de integración inicial: pruebas y build correctos.
- [x] CI de publicación: build y deploy de GitHub Pages correctos.
- [ ] Pruebas ampliadas de validación y servicios para el nuevo módulo de tareas.

## Pendiente de verificación en dispositivo real
- [ ] Instalar desde Safari y añadir a pantalla de inicio.
- [ ] Probar persistencia después de cerrar y abrir la PWA.
- [ ] Probar modo avión y navegación offline.
- [ ] Probar exportación con hoja de compartir / Guardar en Archivos.
- [ ] Probar restauración y cancelación de importación.
- [ ] Revisar contraste, tamaños táctiles y VoiceOver.
- [ ] Confirmar comportamiento de actualización del service worker.

## Pendiente de desarrollo
- [ ] Hábitos y registros diarios.
- [ ] Agenda y eventos.
- [ ] Objetivos.
- [ ] Pruebas de integración de IndexedDB y respaldo.
- [ ] Generar package-lock.json.
- [ ] Evaluar cifrado opcional de respaldos.

## Regla de avance
No marcar una tarea como terminada solo porque se propuso o se escribió código. Distinguir entre implementado, probado automáticamente y probado en iPhone real.
