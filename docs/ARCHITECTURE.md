# LifeOS — Arquitectura

## Estado
Arquitectura inicial de una PWA exclusivamente para iPhone. El código actual es una primera base de desarrollo, no una versión validada.

## Enfoque confirmado
- Aplicación instalable desde Safari en iPhone.
- Experiencia offline-first.
- IndexedDB como almacenamiento local.
- Respaldos manuales para recuperación y traslado de datos.
- Sin cuentas, backend ni sincronización automática en esta etapa.

## Stack inicial
- React + TypeScript estricto.
- Vite.
- vite-plugin-pwa.
- Dexie sobre IndexedDB.
- Zod para validar datos.
- Vitest para pruebas.
- Lucide React para iconografía.

Las versiones declaradas en package.json deben instalarse y probarse antes de considerarse validadas. No agregar dependencias sin justificar su necesidad.

## Límites de arquitectura
1. **Interfaz:** pantallas, navegación y componentes adaptados a iPhone.
2. **Dominio:** modelos y reglas de validación independientes de la interfaz.
3. **Persistencia:** Dexie e IndexedDB, encapsulados en módulos de base de datos y servicios.
4. **Respaldo:** exportación versionada y restauración validada.

No crear capas de sincronización ni adaptadores de servicios remotos hasta que exista una decisión nueva que los justifique.

## Estructura actual
- src/App.tsx: interfaz inicial y navegación.
- src/styles.css: estilos globales.
- src/domain/: esquemas y tipos.
- src/database/: definición de IndexedDB.
- src/services/: operaciones de tareas y respaldos.
- public/: recursos estáticos.
- docs/: documentación del proyecto.

La estructura puede dividirse por módulos cuando aumente la funcionalidad; evitar carpetas vacías y abstracciones prematuras.

## Reglas técnicas
- TypeScript estricto.
- Separar validación, persistencia y presentación.
- Identificadores UUID estables.
- Mantener timestamps de creación y actualización.
- Usar fechas locales YYYY-MM-DD para días de calendario y hábitos; usar UTC para instantes reales.
- Versionar la base de datos y el formato de respaldo.
- Validar todos los respaldos antes de modificar datos.
- No asumir que IndexedDB es permanente ni que está cifrado.
- No cargar datos personales en servicios externos.

## PWA e iOS
El service worker precachea los recursos de la aplicación para permitir su apertura offline después de una carga correcta. Esto no demuestra por sí solo que todos los flujos funcionen sin conexión. La instalación, persistencia, actualizaciones, iconos y respaldos deben probarse en un iPhone real.

No depender de Background Sync ni prometer ejecución en segundo plano.
