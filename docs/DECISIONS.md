# LifeOS — Registro de decisiones

Este documento registra decisiones que afectan el alcance o la arquitectura. Las propuestas no aprobadas deben identificarse como propuestas.

## Decisiones confirmadas

### 2026-12-10 — Propósito
LifeOS será un administrador personal tradicional. Organiza tareas, objetivos, hábitos y eventos ingresados por sus usuarios; no pretende dirigir sus vidas ni convertirse en el centro de otros proyectos.

### 2026-12-10 — Alcance de usuarios
El proyecto permanecerá en un grupo pequeño y cerrado. No se expandirá como producto público ni se comercializará. Cada integrante tendrá sus propios datos independientes.

### 2026-12-10 — Privacidad
Los datos de cada integrante no se compartirán entre usuarios. No habrá funciones sociales.

### 2026-12-10 — Diseño
Diseño Dark Premium, con fondos oscuros, tarjetas grises y acentos azules/violetas.

### 2026-12-13 — Presupuesto
Objetivo de costo cero. No depender de funciones pagadas.

### 2026-12-13 — Colaboración
El usuario mantiene la decisión final. ChatGPT y Claude (plan gratuito) colaboran en planificación, implementación y revisión. GitHub es la fuente oficial. Los cambios deben ser revisables y los asistentes no deben editar simultáneamente los mismos archivos.

### 2026-12-15 — Plataforma
LifeOS será exclusivamente para iPhone. Se desarrollará como PWA instalable desde Safari. No se construirá una versión de escritorio.

### 2026-12-15 — Almacenamiento y recuperación
Por ahora, solo almacenamiento local y respaldos manuales. No habrá cuentas, backend ni sincronización automática. Los respaldos permitirán trasladar o recuperar datos.

### 2026-12-15 — Navegación
La interfaz utilizará navegación inferior adaptada a iPhone.

### 2026-12-15 — Stack inicial
Se inicia con React, TypeScript estricto, Vite, vite-plugin-pwa, Dexie, Zod y Vitest. La implementación debe validarse mediante instalación, pruebas y build antes de considerarse estable.

## Propuestas técnicas pendientes
- iOS 17 como versión mínima: pendiente de validar con los dispositivos reales.
- Cifrado de respaldos con contraseña: pendiente de diseño y decisión.
- Tema exclusivamente oscuro: pendiente de confirmación.

## Cómo añadir decisiones
Registrar fecha, contexto, opciones consideradas, decisión, consecuencias y estado. Si una decisión reemplaza otra, conservar el historial y señalar cuál queda vigente.
