# LifeOS — Roadmap

## Propósito
Administrador personal tradicional para un grupo pequeño y cerrado. Cada integrante utiliza su propia instalación y mantiene sus datos independientes. El repositorio de código puede ser público; los datos de usuarios y respaldos nunca deben publicarse.

## Principios
- Exclusivamente iPhone.
- PWA instalable desde Safari.
- Costo objetivo: $0.
- Offline-first y almacenamiento local.
- Respaldos manuales; sin cuentas, backend ni sincronización automática por ahora.
- Diseño Dark Premium, en español y con semana desde lunes.
- Cambios pequeños, revisables y documentados.

## Etapa 0 — Decisiones y alcance
- [x] Definir propósito y grupo cerrado.
- [x] Definir iPhone como única plataforma.
- [x] Elegir almacenamiento local y respaldos manuales para la primera etapa.
- [x] Definir diseño Dark Premium.
- [x] Crear documentación inicial.

## Etapa 1 — Fundamentos de aplicación
- [x] Crear estructura React, TypeScript y Vite.
- [x] Configurar PWA de forma inicial.
- [x] Crear navegación inferior para iPhone.
- [x] Crear base visual inicial.
- [ ] Instalar dependencias y generar lockfile.
- [ ] Ejecutar build y pruebas.
- [ ] Validar PWA en un iPhone real.

## Etapa 2 — Datos y respaldos
- [x] Crear primera base IndexedDB con Dexie.
- [x] Crear esquemas iniciales con Zod.
- [x] Crear exportación e importación JSON inicial.
- [ ] Probar persistencia y restauración.
- [ ] Mejorar respaldo para Guardar en Archivos en iOS.
- [ ] Evaluar cifrado de respaldos.

## Etapa 3 — Módulos funcionales
- [x] Crear operaciones iniciales de tareas.
- [ ] Completar tareas (fechas, prioridades, edición y filtros).
- [ ] Implementar hábitos y registros diarios.
- [ ] Implementar calendario y eventos.
- [ ] Implementar objetivos.
- [ ] Completar panel de inicio.
- [ ] Añadir estadísticas cuando existan datos suficientes.

## Etapa 4 — Calidad
- [ ] Pruebas de funciones críticas.
- [ ] Manejo de errores y recuperación.
- [ ] Accesibilidad y navegación con VoiceOver.
- [ ] Pruebas offline, instalación, actualización y persistencia en iPhone.
- [ ] Documentación de instalación y recuperación.

## Fuera del alcance actual
- Sincronización automática, backend y cuentas.
- Aplicación de escritorio.
- Recordatorios push.
- Estadísticas avanzadas.

Cualquier incorporación futura requiere una decisión explícita nueva.
