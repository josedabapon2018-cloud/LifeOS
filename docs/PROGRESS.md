# LifeOS — Estado del proyecto

Última actualización: 2026-12-15

## Estado general
**Fase actual:** primera base de aplicación creada en la rama feat/initial-app-foundation. El código está pendiente de instalación de dependencias, ejecución de pruebas y validación en iPhone real.

## Implementado en el repositorio
- [x] Repositorio público de código y documentación.
- [x] Propósito personal y alcance cerrado definidos.
- [x] Decisión de uso exclusivo en iPhone.
- [x] Decisión de almacenamiento local y respaldos manuales, sin cuentas ni sincronización automática.
- [x] Estructura inicial React + TypeScript + Vite.
- [x] Configuración inicial PWA.
- [x] Interfaz móvil inicial con Inicio, Tareas, Agenda, Hábitos y Configuración.
- [x] Creación y cambio de estado de tareas con Dexie/IndexedDB.
- [x] Esquemas iniciales con Zod.
- [x] Flujo inicial de exportación e importación JSON.
- [x] Pruebas unitarias iniciales de validación de esquemas.

## Pendiente de verificación
- [ ] Instalar dependencias y generar lockfile.
- [ ] Ejecutar npm test y npm run build.
- [ ] Probar persistencia y restauración en navegadores reales.
- [ ] Probar instalación, modo offline, exportación e importación en iPhone.
- [ ] Revisar accesibilidad, contraste y navegación con VoiceOver.
- [ ] Comprobar comportamiento de iconos y actualizaciones PWA en iOS.

## Pendiente de desarrollo
- [ ] Implementar hábitos y registros diarios.
- [ ] Implementar calendario y eventos.
- [ ] Implementar objetivos.
- [ ] Mejorar experiencia de respaldo en iOS (hoja de compartir/Guardar en Archivos).
- [ ] Definir y probar cifrado opcional de respaldos.
- [ ] Completar migraciones y validación robusta de fechas.
- [ ] Añadir pruebas de persistencia, importación y exportación.

## Regla de avance
No marcar una tarea como terminada solo porque se propuso o se escribió código. Debe existir en el repositorio y contar con evidencia de prueba. Distinguir entre implementado, probado en entorno local y probado en iPhone real.
