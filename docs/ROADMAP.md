# LifeOS — Roadmap

## Propósito
LifeOS es un administrador personal tradicional para un grupo pequeño y cerrado de personas. Cada integrante tendrá su propio espacio privado e independiente. No es una red social, un producto público ni un servicio comercial.

## Principios
- Uso personal y privado; sin registro público ni crecimiento abierto.
- Costo objetivo: $0. No depender de funciones pagadas para el funcionamiento esencial.
- Experiencia offline-first: las funciones locales deben seguir disponibles sin conexión.
- Cada persona controla sus propios datos.
- La aplicación organiza información ingresada por sus usuarios; no decide sus prioridades ni dirige sus vidas.
- Cambios pequeños, revisables y documentados.

## Etapas

### Etapa 0 — Fundamentos
- [x] Crear repositorio privado.
- [ ] Documentar arquitectura, datos, seguridad y decisiones.
- [ ] Definir alcance exacto de la primera versión.
- [ ] Acordar flujo de trabajo entre Mati, ChatGPT y Claude.

### Etapa 1 — Base técnica y diseño
- [ ] Crear aplicación base con React, TypeScript y Vite.
- [ ] Configurar PWA y estructura de navegación.
- [ ] Implementar sistema visual Dark Premium.
- [ ] Preparar pruebas y convenciones de código.

### Etapa 2 — Persistencia local
- [ ] Diseñar esquema inicial de datos.
- [ ] Implementar almacenamiento local con IndexedDB.
- [ ] Añadir exportación e importación manual de respaldos.
- [ ] Verificar funcionamiento sin conexión.

### Etapa 3 — Módulos principales
- [ ] Inicio / panel general.
- [ ] Tareas.
- [ ] Calendario.
- [ ] Objetivos.
- [ ] Hábitos.
- [ ] Estadísticas.
- [ ] Configuración.

### Etapa 4 — Calidad y estabilidad
- [ ] Pruebas de funciones críticas.
- [ ] Manejo de errores y recuperación.
- [ ] Accesibilidad y adaptación a móvil/escritorio.
- [ ] Verificar respaldos y restauración.

### Etapa 5 — Sincronización privada
- [ ] Evaluar proveedor y límites gratuitos vigentes.
- [ ] Diseñar autenticación y separación estricta de datos.
- [ ] Implementar sincronización automática cuando haya conexión.
- [ ] Gestionar conflictos, reintentos y estados de sincronización.
- [ ] Mantener exportación/importación manual como alternativa.

## Regla de avance
No marcar una tarea como terminada hasta que esté implementada, revisada y probada. Registrar decisiones y cambios relevantes en `DECISIONS.md` y el avance real en `PROGRESS.md`.
