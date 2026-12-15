# LifeOS — Plan de implementación y aceptación

Este plan convierte el alcance aprobado en entregas pequeñas. Cada etapa debe ir en una rama y pull request, con pruebas y revisión antes de fusionarse.

## Protocolo por entrega

1. Leer código y documentación relacionados.
2. Identificar archivos y migraciones afectados.
3. Escribir criterios de aceptación antes de implementar.
4. Implementar el cambio mínimo coherente.
5. Añadir/actualizar pruebas.
6. Ejecutar tests y build en CI.
7. Revisar diff, accesibilidad y compatibilidad de datos.
8. Abrir PR; no fusionar si CI falla o hay migraciones no verificadas.
9. Actualizar PROGRESS y ROADMAP.

## Etapa 0 — Preparación

### 0.1 Documentación
- Mantener decisiones y alcance sincronizados.
- Distinguir modelo objetivo de entidades implementadas.
- Documentar limitaciones de iOS, IndexedDB y cifrado.

### 0.2 Reproducibilidad
- Generar package-lock.json con npm desde package.json real.
- Ejecutar npm ci, npm test y npm run build.
- No fabricar lockfile ni actualizar versiones de forma oportunista.

### 0.3 Regresión y persistencia
- Añadir pruebas de servicios para tareas, hábitos y backups.
- Cubrir restauración inválida sin cambios parciales.
- Añadir fixtures de datos de la versión anterior.
- Verificar índices únicos y relaciones.

### 0.4 Arquitectura
- Extraer navegación y pantallas desde App.tsx de forma incremental.
- Mantener separación UI/servicios/DB.
- Evitar cambios visuales y de comportamiento no relacionados.

**Aceptación de Etapa 0:** documentación consistente; lockfile reproducible; tests de regresión; build correcto; datos existentes preservados; PR revisado.

## Etapa 1 — Fundamentos de interfaz

**Criterios:** Inicio con accesos fijos y resumen del día; temas se aplican de forma consistente; preferencia sobrevive reinicios; controles accesibles; ninguna función actual de tareas/hábitos se rompe.

## Etapa 2 — Organización

**Criterios:** subtareas y dependencias persistentes; dependencias circulares rechazadas; etiquetas compartidas; favoritos sin duplicar registros; papelera restaurable por 30 días; plantillas reusables; buscador respeta privacidad.

## Etapa 3 — Agenda

**Criterios:** eventos con o sin horario; vistas mensual, semanal, diaria y próximos; semana comienza lunes; fechas locales correctas; repetición sin duplicar eventos accidentalmente.

## Etapa 4 — Hábitos y objetivos

**Criterios:** historial por fecha, pausa/archivo sin perder registros, reflexiones opcionales; objetivos/proyectos relacionados; progreso derivado de tareas completadas y claramente explicado.

## Etapa 5 — Notas y diario

**Criterios:** notas y entradas persistentes, búsqueda y etiquetas; preguntas opcionales; bloqueo individual sin filtrar contenido por otras pantallas.

## Etapa 6 — Seguridad

**Criterios:** PIN general e individual; datos privados cifrados según modelo de amenaza acordado; flujo de recuperación explícito; respaldo cifrado autenticado; archivo inválido/contraseña incorrecta no cambia datos.

## Etapa 7 — Validación final

**Criterios:** CI verde; migraciones probadas; instalación PWA, persistencia, modo avión, exportación/restauración, VoiceOver y actualización comprobadas en iPhone real. Registrar qué dispositivo/iOS se probó.

## Coordinación ChatGPT/Claude

- Un solo responsable modifica cada conjunto de archivos por entrega.
- El otro asistente revisa o trabaja en tareas independientes.
- Compartir rama/commit exacto y lista de archivos asignados.
- No combinar cambios no revisados directamente en main.
