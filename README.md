# LifeOS

LifeOS es una aplicación personal de organización, diseñada exclusivamente para iPhone como PWA instalable.

## Estado actual

Fundamentos iniciales en desarrollo. Todavía no es una versión estable ni se ha probado en un iPhone real.

La rama feat/initial-app-foundation contiene una primera interfaz, creación local de tareas, persistencia con IndexedDB, validación inicial y un flujo básico de exportación/restauración JSON.

## Requisitos

- Node.js 20.19 o superior.
- npm.

## Desarrollo local

    npm install
    npm run dev

## Verificaciones

    npm test
    npm run build

## Decisiones principales

- Almacenamiento local y funcionamiento offline.
- Sin cuentas, backend ni sincronización automática por ahora.
- Respaldos manuales exportables e importables.
- Datos independientes por dispositivo.
- Interfaz en español y diseño Dark Premium.
- No incluir datos reales, credenciales ni respaldos en Git.

Consulta docs/ para conocer el alcance, decisiones, arquitectura, datos, seguridad y estado del proyecto.
