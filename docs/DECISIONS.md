# LifeOS — Registro de decisiones

Este documento registra decisiones que afectan el alcance o la arquitectura. Las propuestas no aprobadas deben identificarse como propuestas y no tratarse como compromisos.

## Decisiones confirmadas

### 2026-12-10 — Propósito
LifeOS será un administrador personal tradicional. Organiza tareas, objetivos, hábitos y eventos ingresados por sus usuarios; no pretende dirigir sus vidas ni convertirse en el centro de otros proyectos.

### 2026-12-10 — Alcance de usuarios
El proyecto permanecerá en un grupo pequeño y cerrado. No se expandirá como producto público ni se comercializará. Cada integrante tendrá un espacio privado e independiente.

### 2026-12-10 — Privacidad
Los datos de cada integrante no se compartirán entre usuarios por defecto. No se incluirán funciones sociales sin una decisión explícita posterior.

### 2026-12-10 — Experiencia
Diseño Dark Premium, adaptable a escritorio y móvil. Navegación lateral en escritorio y menú plegable en iPhone.

### 2026-12-10 — Offline y sincronización
La aplicación debe funcionar sin conexión y guardar datos localmente. Se desea sincronización automática cuando sea posible y exportación/importación manual como respaldo.

### 2026-12-13 — Presupuesto
Objetivo de costo cero. No depender de funciones pagadas; revisar límites y condiciones de cualquier plan gratuito antes de adoptarlo.

### 2026-12-13 — Colaboración
El usuario mantiene la decisión final. ChatGPT y Claude (plan gratuito) colaboran en planificación, implementación y revisión. GitHub será la fuente oficial del proyecto. Todo cambio debe revisarse antes de integrarse y no se deben editar simultáneamente los mismos archivos.

## Propuestas técnicas pendientes de validación
- React + TypeScript + Vite para la aplicación.
- PWA para instalación y experiencia offline.
- IndexedDB (posiblemente mediante Dexie) para almacenamiento local.
- Supabase/PostgreSQL como opción para autenticación y sincronización futura.

## Cómo añadir decisiones
Para cada decisión nueva, registrar fecha, contexto, opciones consideradas, decisión, consecuencias y estado (confirmada o propuesta). Si una decisión reemplaza otra, conservar el historial y señalar cuál queda vigente.
