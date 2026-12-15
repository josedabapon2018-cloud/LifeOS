# LifeOS — Registro de decisiones

Las decisiones vigentes prevalecen sobre propuestas anteriores. Las decisiones reemplazadas se conservan como historial.

## Confirmadas

### Propósito y usuarios
LifeOS es un organizador personal tradicional para un grupo pequeño y cerrado. No será un producto público ni comercial. Cada integrante conserva datos independientes. No habrá funciones sociales.

### Plataforma y costo
Solo iPhone mediante PWA instalable desde Safari. Presupuesto objetivo $0. Español y semana desde lunes.

### Datos
Almacenamiento local y respaldos manuales por ahora. Sin cuentas, backend, sincronización automática ni sincronización en segundo plano.

### Stack
React, TypeScript estricto, Vite, vite-plugin-pwa, Dexie, Zod y Vitest.

### Inicio
Panel superior minimalista con accesos rápidos fijos; debajo, resumen del día.

### Agenda
Vistas mensual, semanal, cronológica diaria y próximos eventos.

### Protección
Protección general y protección individual por sección. Método preferido: PIN. El diseño debe distinguir bloqueo de interfaz y cifrado real de datos.

### Apariencia
Tres temas: oscuro, claro y verde. Diseño minimalista con información ampliada solo donde aporte valor. Tamaño de texto ajustable y opción para reducir animaciones.

### Funciones adicionales aprobadas
Favoritos, archivo, papelera, plantillas, progreso automático de proyectos, avisos de respaldo, etiquetas globales, buscador global, accesibilidad, tamaño de texto, preguntas opcionales para el diario, reflexiones opcionales de hábitos y dependencias entre tareas.

### Colaboración
El usuario mantiene la decisión final. ChatGPT y Claude pueden colaborar, pero no deben modificar simultáneamente los mismos archivos. Los cambios se revisan mediante pull requests.

## Pendiente de diseño técnico antes de implementar

- Flujo de recuperación si se olvida el PIN.
- Cifrado de datos privados en reposo y búsqueda de contenido cifrado.
- Formato/versionado de respaldos cifrados.
- Política de retención de papelera y eliminación de registros relacionados.
- Requisitos mínimos de iOS y matriz de pruebas de dispositivos.

## Historial
Las decisiones iniciales de tema exclusivamente oscuro y módulos limitados fueron reemplazadas por las decisiones de apariencia y alcance descritas arriba.
