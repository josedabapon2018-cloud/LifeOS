# LifeOS — Roadmap

## Propósito
Administrador personal tradicional para un grupo pequeño y cerrado. Cada integrante utiliza su propia instalación y mantiene sus datos independientes. El repositorio de código puede ser público; los datos de usuarios y respaldos nunca deben publicarse.

## Principios
- Exclusivamente iPhone.
- PWA instalable desde Safari.
- Costo objetivo: $0.
- Offline-first y almacenamiento local.
- Respaldos manuales; sin cuentas, backend ni sincronización automática.
- Diseño Dark Premium, en español y con semana desde lunes.
- Cambios pequeños, revisables y documentados.

## Etapa 0 — Decisiones y alcance
- [x] Definir propósito y alcance cerrado.
- [x] Definir iPhone como única plataforma.
- [x] Definir almacenamiento local y respaldos manuales.
- [x] Definir diseño Dark Premium.
- [x] Crear documentación inicial.

## Etapa 1 — Fundamentos y publicación
- [x] Crear estructura React, TypeScript y Vite.
- [x] Configurar PWA y despliegue en GitHub Pages.
- [x] Crear navegación inferior para iPhone.
- [x] Publicar la primera versión web.
- [ ] Generar y versionar package-lock.json.
- [ ] Validar instalación, persistencia y modo offline en un iPhone real.

## Etapa 2 — Tareas y recuperación
- [x] Crear, completar, editar y eliminar tareas (eliminación lógica).
- [x] Añadir fechas límite, prioridades, búsqueda y filtros.
- [x] Validar fechas de calendario y estructura de respaldos.
- [x] Restaurar respaldos dentro de una transacción.
- [x] Usar hoja de compartir de iOS cuando el navegador permita compartir archivos.
- [ ] Probar exportación e importación en iPhone real.
- [ ] Diseñar cifrado opcional de respaldos.

## Etapa 3 — Módulos funcionales
- [ ] Implementar hábitos y registros diarios.
- [ ] Implementar calendario y eventos.
- [ ] Implementar objetivos.
- [ ] Completar panel de inicio con información útil.
- [ ] Añadir estadísticas solo cuando existan datos suficientes.

## Etapa 4 — Calidad
- [ ] Pruebas de servicios y persistencia IndexedDB.
- [ ] Generar lockfile y revisar dependencias.
- [ ] Revisar accesibilidad y VoiceOver.
- [ ] Probar offline, instalación, actualización y persistencia en iPhone.
- [ ] Documentar recuperación y límites de almacenamiento.

## Fuera del alcance actual
- Sincronización automática, backend y cuentas.
- Aplicación de escritorio.
- Recordatorios push.
- Estadísticas avanzadas.

Cualquier incorporación futura requiere una decisión explícita nueva.
