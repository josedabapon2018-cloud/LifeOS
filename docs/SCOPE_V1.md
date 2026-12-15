# LifeOS — Alcance de la primera versión

## Objetivo
Entregar una aplicación útil y confiable para organizar tareas, hábitos, eventos y objetivos en un iPhone, con almacenamiento local y recuperación mediante respaldos manuales.

## Incluido en la primera versión
- Inicio con resumen del día.
- Tareas: crear, editar, completar, prioridad y fecha opcional.
- Hábitos: frecuencia por días de la semana y registro diario.
- Calendario: agenda sencilla y eventos básicos.
- Objetivos: metas simples y progreso comprensible.
- Configuración: exportar y restaurar respaldos.
- Funcionamiento offline después de cargar correctamente la aplicación.

## No incluido inicialmente
- Cuentas, backend o sincronización automática.
- Aplicación de escritorio.
- Recordatorios push.
- Funciones sociales o intercambio de datos entre integrantes.
- Estadísticas avanzadas.
- Inteligencia artificial.

## Criterios de calidad
- Los datos deben persistir localmente entre aperturas.
- Un archivo de respaldo debe validarse antes de restaurar.
- Una restauración debe ser transaccional y requerir confirmación antes de reemplazar los datos.
- La aplicación debe explicar que IndexedDB no es un respaldo y puede perderse.
- La instalación, persistencia, modo offline y flujo de archivos deben probarse en un iPhone real.
- No se marcará una función como terminada hasta probarla.

## Fuera de alcance, pero posible a futuro
Sincronización multi-dispositivo y cifrado de extremo a extremo requieren decisiones nuevas y no deben introducirse en la primera versión.
