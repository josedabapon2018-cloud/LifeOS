# LifeOS

LifeOS es una aplicación personal de organización, diseñada exclusivamente para iPhone como PWA instalable.

**Aplicación publicada:** https://josedabapon2018-cloud.github.io/LifeOS/

## Estado actual
Primera versión pública de prueba. Incluye gestión local de tareas, fechas límite, prioridades, búsqueda, filtros y respaldos JSON manuales. Agenda y Hábitos son módulos pendientes; todavía no se considera una versión estable ni se ha validado en un iPhone real.

## Datos y privacidad
- Los datos se almacenan localmente en el navegador mediante IndexedDB.
- No hay cuentas, backend ni sincronización automática.
- Cada instalación mantiene datos independientes.
- Los respaldos JSON no están cifrados: deben guardarse en un lugar privado.
- La persistencia local no sustituye un respaldo externo. El navegador o iOS pueden eliminar datos en determinadas circunstancias.
- El repositorio de código es público; nunca subas datos personales, respaldos, credenciales o secretos.

## Requisitos de desarrollo
- Node.js 20.19 o superior.
- npm.

## Desarrollo local
```sh
npm install
npm run dev
```

## Verificaciones
```sh
npm test
npm run build
```

Consulta `docs/` para conocer alcance, decisiones, arquitectura, seguridad y progreso.
