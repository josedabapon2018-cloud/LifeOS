import { Archive, Check, Pencil, Sparkles, Trash2 } from "lucide-react";
import type { Habit, HabitEntry } from "../domain/schemas";

const WEEKDAYS = [
  { value: 1, label: "L" }, { value: 2, label: "M" }, { value: 3, label: "X" },
  { value: 4, label: "J" }, { value: 5, label: "V" }, { value: 6, label: "S" },
  { value: 0, label: "D" }
];

function localDateISO(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export function HabitList({ habits, entries, onToggle, onEdit, onDelete, onArchive }: {
  habits: Habit[];
  entries: HabitEntry[];
  onToggle: (habit: Habit) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (habit: Habit) => void;
  onArchive: (habit: Habit) => void;
}) {
  if (!habits.length) return <div className="empty"><Sparkles size={19} /><span>Aún no tienes hábitos. Crea uno para comenzar tu seguimiento.</span></div>;
  const today = new Date().getDay();
  const todayISO = localDateISO();
  return <ul className="habit-list">{habits.map((habit) => {
    const scheduled = habit.weekdays.includes(today);
    const paused = Boolean(habit.pausedUntil && habit.pausedUntil >= todayISO);
    const done = entries.some((entry) => entry.habitId === habit.id && entry.completed);
    const days = WEEKDAYS.filter((day) => habit.weekdays.includes(day.value)).map((day) => day.label).join(" · ");
    return <li key={habit.id} className="habit-card">
      <button className={done ? "habit-check checked" : "habit-check"} disabled={!scheduled || paused} onClick={() => onToggle(habit)} aria-label={done ? `Desmarcar ${habit.name}` : `Marcar ${habit.name} como realizado`}><Check size={16} /></button>
      <div className="habit-copy"><b>{habit.name}</b><span>{paused ? "Pausado hasta " + habit.pausedUntil : scheduled ? (done ? "Completado hoy" : "Programado para hoy") : "No programado hoy"} · {days}</span></div>
      <button className="task-action" onClick={() => onArchive(habit)} aria-label={`Archivar ${habit.name}`}><Archive size={15} /></button>
    <button className="task-action" onClick={() => onEdit(habit)} aria-label={`Editar ${habit.name}`}><Pencil size={16} /></button>
      <button className="task-action danger" onClick={() => onDelete(habit)} aria-label={`Eliminar ${habit.name}`}><Trash2 size={16} /></button>
    </li>;
  })}</ul>;
}
