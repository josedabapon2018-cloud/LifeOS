# LifeOS — Alcance funcional aprobado

## Propósito
Organizador personal minimalista para iPhone. El usuario decide qué registrar y cómo organizarse; la app no intenta dirigir su vida.

## Plataforma y datos
- PWA instalable desde Safari.
- Offline-first.
- IndexedDB local.
- Respaldos manuales.
- Sin cuentas, backend ni sincronización automática.
- Español, semana desde lunes.

## Módulos
- Inicio con accesos rápidos fijos y resumen del día.
- Tareas con fechas, prioridades, subtareas, estados, repetición, dependencias, etiquetas, favoritos, archivo y papelera.
- Agenda mensual, semanal, diaria cronológica y próximos eventos.
- Hábitos con frecuencia, historial, reflexiones opcionales y estadísticas.
- Objetivos y proyectos con progreso automático basado en tareas.
- Notas con búsqueda, etiquetas y favoritos.
- Diario por fecha con preguntas opcionales y protección individual.
- Buscador global que respeta las secciones bloqueadas.
- Configuración de temas, accesibilidad, PIN y respaldos.

## Apariencia
Temas oscuro, claro y verde. Estilo minimalista. Información ampliada donde aporte valor. Tamaño de texto ajustable y opción para reducir animaciones.

## Privacidad y respaldo
Protección general y por sección mediante PIN. La implementación debe explicar los límites de un PIN de interfaz y diseñar cifrado real para contenido privado. Respaldos manuales JSON; se aprobaron opciones de contraseña/cifrado, pendientes de diseño seguro.

## No incluido
Cuentas, backend, sincronización, aplicación de escritorio, funciones sociales y push remoto.

## Calidad
No considerar terminado un módulo solo porque compila. Requiere pruebas de dominio, persistencia, integración, migraciones y validación real en iPhone.
