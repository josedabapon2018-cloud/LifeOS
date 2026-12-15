# LifeOS — Arquitectura

## Plataforma y principios

PWA para iPhone, instalable desde Safari. Offline-first, IndexedDB local, respaldos manuales, sin cuentas, backend ni sincronización automática. La arquitectura no debe depender de servicios pagados.

## Stack vigente

- React + TypeScript estricto.
- Vite y vite-plugin-pwa.
- Dexie sobre IndexedDB.
- Zod para validación.
- Vitest para pruebas.
- Lucide React para iconografía.

No se reemplazará el stack sin una justificación técnica y una decisión explícita.

## Capas

1. **Presentación:** pantallas, componentes y navegación.
2. **Dominio:** entidades, esquemas, reglas y casos de uso.
3. **Servicios:** operaciones de módulos y coordinación de reglas.
4. **Persistencia:** tablas Dexie, índices y migraciones.
5. **Infraestructura local:** PWA, exportación e importación de respaldos.

La interfaz no debe acceder directamente a IndexedDB. Las operaciones persistentes pasan por servicios tipados.

## Organización objetivo

```
src/
  app/                 # composición, rutas/vistas y navegación
  components/          # componentes compartidos
  features/
    tasks/
    agenda/
    habits/
    goals/
    projects/
    notes/
    journal/
    search/
    settings/
  domain/              # tipos y esquemas compartidos
  database/            # Dexie, tablas y migraciones
  services/            # backup, seguridad y utilidades compartidas
  styles/              # tokens y temas
  test/                # utilidades y fixtures
```

La migración desde la estructura actual será incremental. No crear carpetas vacías ni mover todo en un cambio masivo; cada extracción debe mantener el comportamiento y las pruebas.

## Reglas de datos

- UUID estables.
- Timestamps de auditoría en ISO 8601 UTC.
- Fechas de calendario como YYYY-MM-DD local, sin convertirlas a instantes UTC.
- Validación en los límites de entrada y restauración.
- Versionar la base Dexie y el formato de backup por separado.
- Cada cambio de esquema debe incluir migración y prueba desde datos anteriores.
- Evitar borrar registros relacionados en cascada sin una regla explícita.

## PWA e iOS

El precache permite cargar recursos después de una instalación/carga correcta; no garantiza que todos los flujos sean offline. Instalación, persistencia, compartir archivos, restauración, VoiceOver y actualización del service worker requieren pruebas en dispositivo real.

No prometer Background Sync ni ejecución garantizada en segundo plano.

## Calidad

Cada módulo tendrá pruebas de dominio/servicios, persistencia y casos límite. CI debe ejecutar instalación reproducible, tests y build. La verificación automatizada no sustituye las pruebas en iPhone.
