import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import {
  ArrowDownToLine, CalendarDays, Check, Circle, ClipboardList, House,
  Pencil, Plus, Search, Settings2, Sparkles, Trash2, X
} from "lucide-react";
import { db, requestPersistentStorage } from "./database/db";
import type { Task } from "./domain/schemas";
import { downloadBackup, restoreBackup } from "./services/backup";
import { createTask, deleteTask, toggleTask, updateTask } from "./services/tasks";

type Tab = "home" | "tasks" | "calendar" | "habits" | "settings";
type TaskFilter = "all" | "pending" | "completed";
type Priority = Task["priority"];

function dateLabel(): string {
  return new Intl.DateTimeFormat("es-CL", {
    weekday: "long", day: "numeric", month: "long"
  }).format(new Date());
}

function formatDueDate(value: string): string {
  return new Intl.DateTimeFormat("es-CL", {
    day: "numeric", month: "short"
  }).format(new Date(value + "T12:00:00"));
}

export default function App() {
  const [tab, setTab] = useState<Tab>("home");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function refreshTasks() {
    const items = await db.tasks.filter((task) => !task.deletedAt).toArray();
    items.sort((a, b) => {
      if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed);
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return b.createdAt.localeCompare(a.createdAt);
    });
    setTasks(items);
  }

  useEffect(() => {
    void refreshTasks().catch(() => setMessage("No se pudieron cargar tus tareas."));
    void requestPersistentStorage();
  }, []);

  const pending = useMemo(() => tasks.filter((task) => !task.completed).length, [tasks]);
  const completed = tasks.length - pending;
  const visibleTasks = useMemo(() => tasks.filter((task) => {
    const matchesFilter = filter === "all" ||
      (filter === "pending" && !task.completed) ||
      (filter === "completed" && task.completed);
    return matchesFilter && task.title.toLocaleLowerCase("es").includes(search.trim().toLocaleLowerCase("es"));
  }), [tasks, filter, search]);

  function resetTaskForm() {
    setTitle("");
    setDueDate("");
    setPriority("medium");
    setEditingId(null);
  }

  function beginEdit(task: Task) {
    setTitle(task.title);
    setDueDate(task.dueDate ?? "");
    setPriority(task.priority);
    setEditingId(task.id);
    setTab("tasks");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle || busy) return;
    setBusy(true);
    try {
      if (editingId) {
        const current = tasks.find((task) => task.id === editingId);
        if (!current) throw new Error("La tarea ya no existe.");
        await updateTask(current, { title: cleanTitle, dueDate: dueDate || undefined, priority });
        setMessage("Cambios guardados.");
      } else {
        await createTask(cleanTitle, { dueDate: dueDate || undefined, priority });
        setMessage("Tarea guardada en este iPhone.");
      }
      resetTaskForm();
      await refreshTasks();
    } catch {
      setMessage("No se pudo guardar la tarea. Inténtalo otra vez.");
    } finally {
      setBusy(false);
    }
  }

  async function changeTask(task: Task) {
    try {
      await toggleTask(task);
      await refreshTasks();
    } catch {
      setMessage("No se pudo actualizar la tarea.");
    }
  }

  async function removeTask(task: Task) {
    if (!window.confirm("¿Eliminar esta tarea?")) return;
    try {
      await deleteTask(task);
      await refreshTasks();
      if (editingId === task.id) resetTaskForm();
      setMessage("Tarea eliminada.");
    } catch {
      setMessage("No se pudo eliminar la tarea.");
    }
  }

  async function importBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !window.confirm("Restaurar reemplazará los datos actuales de este iPhone. ¿Continuar?")) return;
    setBusy(true);
    try {
      await restoreBackup(file);
      await refreshTasks();
      resetTaskForm();
      setMessage("Respaldo restaurado correctamente.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo restaurar el respaldo.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="shell">
    <header className="topbar">
      <div className="brand-icon" aria-hidden="true">L</div>
      <b>lifeos</b>
      <button className="icon-button" onClick={() => setTab("settings")} aria-label="Configuración"><Settings2 /></button>
    </header>
    <main className="content">
      {tab === "home" && <>
        <p className="eyebrow">{dateLabel()}</p>
        <h1>Tu día, <span>a tu ritmo.</span></h1>
        <p className="muted intro">Un espacio claro para ordenar lo que importa.</p>
        <section className="summary" aria-label="Resumen de tareas">
          <div><small>PENDIENTES</small><strong>{pending}</strong><p>{completed} completadas</p></div>
          <Sparkles className="sparkle" aria-hidden="true" />
        </section>
        <div className="section-title"><h2>Próximas tareas</h2><button onClick={() => setTab("tasks")}>Ver todas</button></div>
        <TaskList tasks={tasks.filter((task) => !task.completed).slice(0, 4)} onToggle={changeTask} onEdit={beginEdit} onDelete={removeTask} />
        <button className="primary wide" onClick={() => { resetTaskForm(); setTab("tasks"); }}><Plus size={18} /> Añadir tarea</button>
      </>}
      {tab === "tasks" && <>
        <p className="eyebrow">ORGANIZACIÓN</p>
        <h1>Mis tareas<span>.</span></h1>
        <p className="muted intro">Pequeños pasos, a tu manera.</p>
        <form className="task-form" onSubmit={saveTask}>
          <label className="sr-only" htmlFor="task-title">Nombre de la tarea</label>
          <input id="task-title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} placeholder="¿Qué necesitas hacer?" required />
          <button className="primary" type="submit" disabled={!title.trim() || busy} aria-label={editingId ? "Guardar cambios" : "Añadir tarea"}>{editingId ? <Check /> : <Plus />}</button>
        </form>
        <div className="task-options">
          <label>Fecha límite<input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></label>
          <label>Prioridad<select value={priority} onChange={(event) => setPriority(event.target.value as Priority)}><option value="low">Baja</option><option value="medium">Media</option><option value="high">Alta</option></select></label>
        </div>
        {editingId && <button className="cancel-edit" onClick={resetTaskForm}><X size={14} /> Cancelar edición</button>}
        <div className="task-tools">
          <div className="search-box"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar tareas" aria-label="Buscar tareas" /></div>
          <div className="filters" role="group" aria-label="Filtrar tareas">
            <button className={filter === "all" ? "selected" : ""} onClick={() => setFilter("all")}>Todas</button>
            <button className={filter === "pending" ? "selected" : ""} onClick={() => setFilter("pending")}>Pendientes</button>
            <button className={filter === "completed" ? "selected" : ""} onClick={() => setFilter("completed")}>Hechas</button>
          </div>
        </div>
        <TaskList tasks={visibleTasks} onToggle={changeTask} onEdit={beginEdit} onDelete={removeTask} />
      </>}
      {tab === "calendar" && <Placeholder title="Agenda" description="La agenda y los eventos se incorporarán en una siguiente etapa." />}
      {tab === "habits" && <Placeholder title="Hábitos" description="El registro diario y las frecuencias están pendientes de implementación." />}
      {tab === "settings" && <>
        <p className="eyebrow">PREFERENCIAS</p><h1>Configuración<span>.</span></h1>
        <p className="muted intro">Tus datos se guardan localmente en este dispositivo.</p>
        <section className="setting"><ArrowDownToLine /><div><b>Crear respaldo</b><p>Guarda una copia de tus tareas y datos en un archivo.</p></div><button disabled={busy} onClick={() => void downloadBackup().then(() => setMessage("Respaldo preparado.")).catch(() => setMessage("No se pudo exportar el respaldo."))}>Exportar</button></section>
        <section className="setting"><ArrowDownToLine /><div><b>Restaurar respaldo</b><p>Reemplaza los datos de este dispositivo.</p></div><label className="file-button">Importar<input type="file" accept="application/json,.json" onChange={importBackup} disabled={busy} /></label></section>
        <p className="notice">Los respaldos JSON no están cifrados. Guárdalos en un lugar privado. El navegador también puede eliminar datos locales; exporta copias periódicamente.</p>
        <p className="version">LifeOS · versión inicial</p>
      </>}
      {message && <p className="message" role="status">{message}</p>}
    </main>
    <nav className="bottom-nav" aria-label="Navegación principal">
      <NavButton active={tab === "home"} label="Inicio" onClick={() => setTab("home")}><House /></NavButton>
      <NavButton active={tab === "tasks"} label="Tareas" onClick={() => setTab("tasks")}><ClipboardList /></NavButton>
      <NavButton active={tab === "calendar"} label="Agenda" onClick={() => setTab("calendar")}><CalendarDays /></NavButton>
      <NavButton active={tab === "habits"} label="Hábitos" onClick={() => setTab("habits")}><Sparkles /></NavButton>
      <NavButton active={tab === "settings"} label="Más" onClick={() => setTab("settings")}><Settings2 /></NavButton>
    </nav>
  </div>;
}

function NavButton({ active, label, onClick, children }: { active: boolean; label: string; onClick: () => void; children: ReactNode }) {
  return <button className={active ? "nav-button active" : "nav-button"} onClick={onClick} aria-current={active ? "page" : undefined}>{children}<span>{label}</span></button>;
}

function TaskList({ tasks, onToggle, onEdit, onDelete }: {
  tasks: Task[];
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}) {
  if (!tasks.length) return <div className="empty"><Circle size={19} /><span>No hay tareas en esta vista. Puedes crear una cuando quieras.</span></div>;
  return <ul className="task-list">{tasks.map((task) => <li key={task.id} className={task.completed ? "task done" : "task"}>
    <button className="task-toggle" onClick={() => onToggle(task)} aria-label={task.completed ? `Marcar ${task.title} como pendiente` : `Completar ${task.title}`}>
      <span className="check">{task.completed && <Check size={14} />}</span>
    </button>
    <div className="task-copy"><span className="task-name">{task.title}</span><span className="task-meta">
      <span className={`priority priority-${task.priority}`}>{task.priority === "high" ? "Alta" : task.priority === "low" ? "Baja" : "Media"}</span>
      {task.dueDate && <span className="due-date"><CalendarDays size={12} /> {formatDueDate(task.dueDate)}</span>}
    </span></div>
    <button className="task-action" onClick={() => onEdit(task)} aria-label={`Editar ${task.title}`}><Pencil size={16} /></button>
    <button className="task-action danger" onClick={() => onDelete(task)} aria-label={`Eliminar ${task.title}`}><Trash2 size={16} /></button>
  </li>)}</ul>;
}

function Placeholder({ title, description }: { title: string; description: string }) {
  return <section className="placeholder"><Sparkles size={28} /><p className="eyebrow">EN CONSTRUCCIÓN</p><h1>{title}<span>.</span></h1><p className="muted">{description}</p></section>;
}
