import { Archive, CalendarDays, Check, Circle, Pencil, Star, Trash2 } from "lucide-react";
import type { Task } from "../domain/schemas";

function formatDueDate(value: string): string {
  return new Intl.DateTimeFormat("es-CL", { day: "numeric", month: "short" }).format(new Date(value + "T12:00:00"));
}

export function TaskList({ tasks, onToggle, onEdit, onDelete, onFavorite, onArchive }: {
  tasks: Task[];
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onFavorite: (task: Task) => void;
  onArchive: (task: Task) => void;
}) {
  if (!tasks.length) return <div className="empty"><Circle size={19} /><span>No hay tareas en esta vista. Puedes crear una cuando quieras.</span></div>;
  return <ul className="task-list">{tasks.map((task) => <li key={task.id} className={task.completed ? "task done" : "task"}>
    <button className="task-toggle" onClick={() => onToggle(task)} aria-label={task.completed ? `Marcar ${task.title} como pendiente` : `Completar ${task.title}`}>
      <span className="check">{task.completed && <Check size={14} />}</span>
    </button>
    <div className="task-copy"><span className="task-name">{task.title}</span><span className="task-meta">
      {task.favorite && <span aria-label="Favorita">★</span>}
      <span className={`priority priority-${task.priority}`}>{task.priority === "high" ? "Alta" : task.priority === "low" ? "Baja" : "Media"}</span>
      {task.dueDate && <span className="due-date"><CalendarDays size={12} /> {formatDueDate(task.dueDate)}</span>}
      {task.tags.map((tag) => <span key={tag}>#{tag}</span>)}
    </span></div>
    <button className="task-action" onClick={() => onFavorite(task)} aria-label={task.favorite ? "Quitar favorito" : "Marcar favorito"}><Star size={15} fill={task.favorite ? "currentColor" : "none"} /></button>
    <button className="task-action" onClick={() => onArchive(task)} aria-label={task.archivedAt ? "Desarchivar tarea" : "Archivar tarea"}><Archive size={15} /></button>
    <button className="task-action" onClick={() => onEdit(task)} aria-label={`Editar ${task.title}`}><Pencil size={16} /></button>
    <button className="task-action danger" onClick={() => onDelete(task)} aria-label={`Eliminar ${task.title}`}><Trash2 size={16} /></button>
  </li>)}</ul>;
}
