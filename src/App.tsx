import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ChangeEvent, ReactNode } from "react";
import { ArrowDownToLine, CalendarDays, Check, Circle, ClipboardList, House, Plus, Settings2, Sparkles } from "lucide-react";
import { db, requestPersistentStorage } from "./database/db";
import type { Task } from "./domain/schemas";
import { downloadBackup, restoreBackup } from "./services/backup";
import { createTask, toggleTask } from "./services/tasks";

type Tab = "home" | "tasks" | "calendar" | "habits" | "settings";

function dateLabel(): string {
  return new Intl.DateTimeFormat("es-CL", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
}

export default function App() {
  const [tab, setTab] = useState<Tab>("home");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function refreshTasks() {
    const items = await db.tasks.filter((task) => !task.deletedAt).toArray();
    setTasks(items.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  }

  useEffect(() => {
    void refreshTasks();
    void requestPersistentStorage();
  }, []);

  const pending = useMemo(() => tasks.filter((task) => !task.completed).length, [tasks]);

  async function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || busy) return;
    setBusy(true);
    try {
      await createTask(title.trim());
      setTitle("");
      await refreshTasks();
      setMessage("Tarea guardada en este iPhone.");
    } catch {
      setMessage("No se pudo guardar la tarea.");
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

  async function importBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !window.confirm("Esto reemplazará los datos actuales. ¿Continuar?")) return;
    setBusy(true);
    try {
      await restoreBackup(file);
      await refreshTasks();
      setMessage("Respaldo restaurado.");
    } catch {
      setMessage("Respaldo inválido o incompatible. Los datos actuales no se modificaron.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="shell">
    <header className="topbar"><div className="brand-icon">L</div><b>lifeos</b><button className="icon-button" onClick={() => setTab("settings")} aria-label="Configuración"><Settings2 /></button></header>
    <main className="content">
      {tab === "home" && <>
        <p className="eyebrow">{dateLabel()}</p>
        <h1>Tu día, <span>a tu ritmo.</span></h1>
        <p className="muted intro">Un espacio claro para ordenar lo que importa.</p>
        <section className="summary"><div><small>PENDIENTES</small><strong>{pending}</strong><p>tareas por completar</p></div><Sparkles className="sparkle" /></section>
        <div className="section-title"><h2>Lo que tienes hoy</h2><button onClick={() => setTab("tasks")}>Ver todas</button></div>
        <TaskList tasks={tasks.slice(0, 4)} onToggle={changeTask} />
        <button className="primary wide" onClick={() => setTab("tasks")}><Plus size={18} /> Añadir tarea</button>
      </>}
      {tab === "tasks" && <>
        <p className="eyebrow">ORGANIZACIÓN</p><h1>Mis tareas<span>.</span></h1><p className="muted intro">Pequeños pasos, a tu manera.</p>
        <form className="task-form" onSubmit={addTask}><input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} placeholder="¿Qué necesitas hacer?" aria-label="Nueva tarea" /><button className="primary" disabled={!title.trim() || busy} aria-label="Guardar tarea"><Plus /></button></form>
        <TaskList tasks={tasks} onToggle={changeTask} />
      </>}
      {tab === "calendar" && <Placeholder title="Agenda" description="La agenda y los eventos se incorporarán en una siguiente etapa." />}
      {tab === "habits" && <Placeholder title="Hábitos" description="El registro diario y las frecuencias están pendientes de implementación." />}
      {tab === "settings" && <>
        <p className="eyebrow">PREFERENCIAS</p><h1>Configuración<span>.</span></h1><p className="muted intro">Tus datos se guardan localmente en este dispositivo.</p>
        <section className="setting"><ArrowDownToLine /><div><b>Crear respaldo</b><p>Exporta tus datos a un archivo JSON.</p></div><button onClick={() => void downloadBackup().then(() => setMessage("Respaldo preparado.")).catch(() => setMessage("No se pudo exportar."))}>Exportar</button></section>
        <section className="setting"><ArrowDownToLine /><div><b>Restaurar respaldo</b><p>Reemplaza los datos de este dispositivo.</p></div><label className="file-button">Importar<input type="file" accept="application/json,.json" onChange={importBackup} disabled={busy} /></label></section>
        <p className="notice">Mantén respaldos periódicos. El almacenamiento del navegador puede perderse si se eliminan los datos de la app.</p>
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
  return <button className={active ? "nav-button active" : "nav-button"} onClick={onClick}>{children}<span>{label}</span></button>;
}

function TaskList({ tasks, onToggle }: { tasks: Task[]; onToggle: (task: Task) => void }) {
  if (!tasks.length) return <div className="empty"><Circle size={19} /><span>Todavía no hay tareas. Agrega la primera cuando quieras.</span></div>;
  return <div className="task-list">{tasks.map((task) => <button key={task.id} className={task.completed ? "task done" : "task"} onClick={() => onToggle(task)}><span className="check">{task.completed && <Check size={14} />}</span><span>{task.title}</span></button>)}</div>;
}

function Placeholder({ title, description }: { title: string; description: string }) {
  return <section className="placeholder"><Sparkles size={28} /><p className="eyebrow">EN CONSTRUCCIÓN</p><h1>{title}<span>.</span></h1><p className="muted">{description}</p></section>;
}
