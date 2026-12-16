# LifeOS

LifeOS es una aplicación personal de organización para iPhone, distribuida como PWA instalable desde Safari.

**Aplicación:** https://josedabapon2018-cloud.github.io/LifeOS/

## Estado actual

La base funcional incluye tareas organizadas por proyectos, objetivos con progreso derivado, hábitos básicos, agenda, notas y diario, con almacenamiento local Dexie/IndexedDB y respaldos manuales cifrados. Incluye PIN, cifrado de notas/diario/reflexiones, recuperación y papelera; quedan pendientes el pulido de accesibilidad, la vista semanal horaria, fixtures completos de migración y validación en iPhone real. La publicación y el CI han pasado, pero todavía falta validar la experiencia completa en un iPhone real.

Consulta [docs/PROGRESS.md](docs/PROGRESS.md) para el estado detallado y [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) para el orden de trabajo.

## Principios

- Solo iPhone mediante PWA.
- Offline-first y datos locales independientes por instalación.
- Sin cuentas, backend ni sincronización automática.
- Respaldos manuales bajo control del usuario.
- Costo objetivo de $0.
- Español y semana desde lunes.
- El código público nunca debe contener datos personales, respaldos ni secretos.

## Desarrollo

Requisitos: Node.js 20.19+ y npm.

```sh
npm install
npm run dev
npm test
npm run build
```

Se debe usar `npm ci` cuando exista un `package-lock.json` verificado. No generar ni inventar un lockfile manualmente: debe producirse con npm y revisarse junto con el árbol de dependencias.

## Documentación

- [Arquitectura](docs/ARCHITECTURE.md)
- [Modelo de datos](docs/DATABASE.md)
- [Decisiones](docs/DECISIONS.md)
- [Seguridad](docs/SECURITY.md)
- [Alcance](docs/SCOPE_V1.md)
- [Progreso](docs/PROGRESS.md)
- [Roadmap](docs/ROADMAP.md)
- [Plan de implementación](docs/IMPLEMENTATION_PLAN.md)
