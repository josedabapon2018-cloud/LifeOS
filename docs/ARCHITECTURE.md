# LifeOS — Arquitectura

## Estado
Propuesta inicial. Las decisiones técnicas pueden cambiar mediante una entrada en `DECISIONS.md`.

## Enfoque
Aplicación web instalable (PWA), offline-first, con persistencia local como base. La sincronización remota se incorporará después de validar el uso local.

## Stack propuesto
- React
- TypeScript
- Vite
- PWA
- IndexedDB mediante una capa de acceso (por ejemplo, Dexie)
- Servicio remoto de autenticación y base de datos para sincronización futura (Supabase/PostgreSQL es una opción por evaluar).

Ninguna dependencia debe considerarse definitiva hasta comprobar mantenimiento, compatibilidad, seguridad y costo real.

## Capas
1. **Presentación:** páginas, componentes, navegación y estilos.
2. **Módulos:** tareas, calendario, objetivos, hábitos, estadísticas y configuración.
3. **Dominio:** tipos, reglas y validaciones independientes de la interfaz.
4. **Persistencia local:** repositorios y operaciones sobre IndexedDB.
5. **Sincronización:** cola de cambios, estado de conexión, reintentos y resolución de conflictos (etapa posterior).
6. **Servicios externos:** adaptadores para autenticación y almacenamiento remoto, aislados del resto de la aplicación.

## Estructura objetivo
```text
lifeos/
├── public/
├── docs/
├── src/
│   ├── app/
│   ├── components/
│   ├── modules/
│   │   ├── dashboard/
│   │   ├── tasks/
│   │   ├── calendar/
│   │   ├── goals/
│   │   ├── habits/
│   │   ├── statistics/
│   │   └── settings/
│   ├── domain/
│   ├── database/
│   ├── services/
│   ├── hooks/
│   ├── styles/
│   └── types/
├── tests/
├── package.json
└── README.md
```

La estructura es orientativa; crear carpetas cuando exista código que las necesite, evitando directorios vacíos sin propósito.

## Reglas técnicas
- TypeScript en modo estricto cuando sea viable.
- Componentes pequeños y responsabilidades claras.
- La lógica de negocio no debe depender directamente de componentes visuales.
- Acceso a datos mediante repositorios o servicios definidos; evitar consultas dispersas desde la interfaz.
- No introducir dependencias sin explicar su función y costo.
- No guardar secretos, tokens ni credenciales en el repositorio.
- Toda operación de datos debe contemplar errores y estados vacíos.
- No asumir que la sincronización está disponible; la app debe degradarse correctamente a modo local.

## Offline y sincronización
La base local es la fuente operativa mientras no exista una sincronización implementada y validada. La sincronización futura debe contemplar identificadores estables, marcas de actualización, borrados, reintentos idempotentes y conflictos. No prometer sincronización perfecta ni sobrescrituras automáticas sin una política definida.
