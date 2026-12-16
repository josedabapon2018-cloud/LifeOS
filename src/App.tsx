import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import {
  ArrowDownToLine, Archive, CalendarDays, Check, Circle, ClipboardList, House, Star,
  Pencil, Plus, Search, Settings2, Sparkles, Trash2, X
} from "lucide-react";
import { db, requestPersistentStorage } from "./database/db";
import type { CalendarEvent, Goal, Habit, HabitEntry, JournalEntry, Note, Task, TaskTemplate } from "./domain/schemas";
import { downloadBackup, getLastBackupAt, restoreBackup } from "./services/backup";
import { archiveTask, createTask, deleteTask, toggleFavoriteTask, toggleTask, unarchiveTask, updateTask } from "./services/tasks";
import { archiveHabit, createHabit, deleteHabit, listHabitEntries, saveHabitReflection, toggleHabitEntry, unarchiveHabit, updateHabit } from "./services/habits";
import { createCalendarEvent, deleteCalendarEvent, listCalendarEvents, updateCalendarEvent } from "./services/calendar";
import { loadPreferences, savePreferences, type Preferences } from "./services/preferences";
import { archiveNote, createNote, deleteNote, listNotes, unarchiveNote, updateNote } from "./services/notes";
import { listJournalEntries, saveJournalEntry } from "./services/journal";
import { createGoal, createProject, deleteGoal, deleteProject, listGoals, listProjectSummaries, updateGoal, updateProject, type ProjectSummary } from "./services/projects";
import { changeSecurityPin, hasSecurityPin, lockSecurity, resetSecurityPinWithRecovery, setupSecurityPin, unlockSecurityPin } from "./services/security";
import { createTaskTemplate, deleteTaskTemplate, listTaskTemplates } from "./services/task-templates";
import { listTrash, purgeExpiredTrash, restoreTrashItem, type TrashItem } from "./services/trash";

type Tab = "home" | "tasks" | "calendar" | "habits" | "settings" | "notes" | "journal" | "projects";
type TaskFilter = "all" | "pending" | "completed" | "archived";
type Priority = Task["priority"];
type CalendarView = "month" | "week" | "day" | "upcoming";
type GlobalResult = { type: "task" | "event" | "note" | "habit" | "project" | "goal"; id: string; title: string; detail: string };

const JOURNAL_PROMPTS = [
  "¿Qué momento de hoy te gustaría recordar?",
  "¿Qué te salió mejor de lo que esperabas?",
  "¿Qué te gustaría dejar atrás de este día?",
  "¿Qué aprendiste sobre ti?",
  "¿Qué pequeño paso te acercó a algo importante?",
  "¿Qué conversación te dejó pensando?",
  "¿Qué agradeces de hoy?",
  "¿Qué te gustaría intentar distinto mañana?",
  "¿Qué te dio energía hoy?",
  "¿Qué te costó y cómo lo enfrentaste?",
  "¿Qué hiciste por ti hoy?",
  "¿Qué idea te gustaría explorar?",
  "¿Qué te gustaría decirle a alguien?",
  "¿Qué parte de tu día pasó demasiado rápido?",
  "¿Qué te gustaría celebrar, aunque sea pequeño?",
  "¿Qué te gustaría recordar de esta semana?",
  "¿Qué te preocupa y qué parte sí puedes manejar?",
  "¿Qué hábito te gustaría cuidar mañana?",
  "¿Qué te hizo reír?",
  "¿Qué necesitas para descansar mejor?"
];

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

function addDays(value: string, amount: number): string {
  const date = new Date(value + "T12:00:00");
  date.setDate(date.getDate() + amount);
  return localDateFromDate(date);
}

function localDateFromDate(date: Date): string {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

function monthGrid(value: string): string[] {
  const date = new Date(value + "T12:00:00");
  date.setDate(1);
  const offset = (date.getDay() + 6) % 7;
  const first = addDays(localDateFromDate(date), -offset);
  return Array.from({ length: 42 }, (_, index) => addDays(first, index));
}

function eventOccursOn(event: CalendarEvent, date: string): boolean {
  if (event.deletedAt || date < event.startDate) return false;
  if (event.recurrence === "none") {
    return date === event.startDate || Boolean(event.endDate && date <= event.endDate);
  }
  const start = new Date(event.startDate + "T12:00:00");
  const current = new Date(date + "T12:00:00");
  if (event.recurrence === "daily") return true;
  if (event.recurrence === "weekly") return start.getDay() === current.getDay();
  if (event.recurrence === "monthly") return start.getDate() === current.getDate();
  return start.getMonth() === current.getMonth() && start.getDate() === current.getDate();
}

function nextOccurrenceDate(event: CalendarEvent, fromDate: string): string | null {
  if (event.deletedAt) return null;
  const firstDate = fromDate < event.startDate ? event.startDate : fromDate;
  const cursor = new Date(firstDate + "T12:00:00");
  for (let offset = 0; offset <= 3660; offset += 1) {
    const local = new Date(cursor.getTime() - cursor.getTimezoneOffset() * 60_000);
    const date = local.toISOString().slice(0, 10);
    if (eventOccursOn(event, date)) return date;
    cursor.setDate(cursor.getDate() + 1);
  }
  return null;
}

function weekDates(value: string): string[] {
  const weekday = new Date(value + "T12:00:00").getDay();
  const monday = addDays(value, -((weekday + 6) % 7));
  return Array.from({length:7},(_,index)=>addDays(monday,index));
}

function monthShift(value: string, amount: number): string {
  const date = new Date(value + "T12:00:00");
  date.setDate(1);
  date.setMonth(date.getMonth() + amount);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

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
  const [preferences, setPreferences] = useState<Preferences>(() => loadPreferences());
  const [securityConfigured, setSecurityConfigured] = useState(() => hasSecurityPin());
  const [unlocked, setUnlocked] = useState(() => !hasSecurityPin());
  const [pinInput, setPinInput] = useState("");
  const [pinConfirmation, setPinConfirmation] = useState("");
  const [pinError, setPinError] = useState("");
  const [sectionPinPrompt, setSectionPinPrompt] = useState<"notes" | "journal" | null>(null);
  const [sectionPinInput, setSectionPinInput] = useState("");
  const [sectionPinError, setSectionPinError] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [showRecoveryDialog, setShowRecoveryDialog] = useState(false);
  const [showRecoveryForm, setShowRecoveryForm] = useState(false);
  const [recoveryInput, setRecoveryInput] = useState("");
  const [recoveryNewPin, setRecoveryNewPin] = useState("");
  const [recoveryPinConfirmation, setRecoveryPinConfirmation] = useState("");
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [newPinConfirmation, setNewPinConfirmation] = useState("");
  const [tab, setTab] = useState<Tab>("home");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [archivedHabits, setArchivedHabits] = useState<Habit[]>([]);
  const [todayEntries, setTodayEntries] = useState<HabitEntry[]>([]);
  const [allHabitEntries, setAllHabitEntries] = useState<HabitEntry[]>([]);
  const [selectedHistoryHabitId, setSelectedHistoryHabitId] = useState("");
  const [habitReflection, setHabitReflection] = useState("");
  const [habitPausedUntil, setHabitPausedUntil] = useState("");
  const [habitName, setHabitName] = useState("");
  const [habitWeekdays, setHabitWeekdays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [taskTags, setTaskTags] = useState("");
  const [taskParentId, setTaskParentId] = useState("");
  const [taskDependencies, setTaskDependencies] = useState<string[]>([]);
  const [taskProjectId, setTaskProjectId] = useState("");
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [projectTitle, setProjectTitle] = useState("");
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectDescription, setProjectDescription] = useState("");
  const [projectGoalId, setProjectGoalId] = useState("");
  const [goalTitle, setGoalTitle] = useState("");
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [goalDescription, setGoalDescription] = useState("");
  const [goalDate, setGoalDate] = useState("");
  const [taskTemplates, setTaskTemplates] = useState<TaskTemplate[]>([]);
  const [templateName, setTemplateName] = useState("");
  const [globalQuery, setGlobalQuery] = useState("");
  const [deletedTasks, setDeletedTasks] = useState<TrashItem[]>([]);
  const [archivedNotes, setArchivedNotes] = useState<Note[]>([]);
  const [lastBackupAt, setLastBackupAt] = useState<string | null>(() => getLastBackupAt());
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [calendarView, setCalendarView] = useState<CalendarView>("month");
  const [selectedDate, setSelectedDate] = useState(localDateISO());
  const [eventTitle, setEventTitle] = useState("");
  const [eventStartDate, setEventStartDate] = useState(localDateISO());
  const [eventStartTime, setEventStartTime] = useState("");
  const [eventEndDate, setEventEndDate] = useState("");
  const [eventEndTime, setEventEndTime] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [eventRecurrence, setEventRecurrence] = useState<CalendarEvent["recurrence"]>("none");
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteTags, setNoteTags] = useState("");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [journalDate, setJournalDate] = useState(localDateISO());
  const [journalTitle, setJournalTitle] = useState("");
  const [journalContent, setJournalContent] = useState("");
  const [journalPromptIndex, setJournalPromptIndex] = useState(() => Math.floor(Date.now()/86400000) % JOURNAL_PROMPTS.length);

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

  async function refreshDeleted() { setDeletedTasks(await listTrash()); }
  async function refreshTemplates() { setTaskTemplates(await listTaskTemplates()); }
  async function refreshProjects() {
    const [items, goalItems] = await Promise.all([listProjectSummaries(), listGoals()]);
    setProjects(items); setGoals(goalItems);
  }

  async function refreshEvents() {
    setEvents(await listCalendarEvents());
  }

  async function refreshNotes() {
    const items = await listNotes();
    setNotes(items.filter((note) => !note.deletedAt && !note.archivedAt)
      .sort((a, b) => Number(b.favorite) - Number(a.favorite) || b.updatedAt.localeCompare(a.updatedAt)));
    setArchivedNotes(items.filter((note) => !note.deletedAt && Boolean(note.archivedAt)));
  }

  async function refreshJournal() {
    setJournalEntries(await listJournalEntries());
  }

  async function refreshHabits() {
    const date = localDateISO();
    const [allItems, entries, history] = await Promise.all([
      db.habits.filter((habit) => !habit.deletedAt).toArray(),
      db.habitEntries.where("date").equals(date).toArray(),
      listHabitEntries()
    ]);
    const items = allItems.filter((habit) => !habit.archivedAt);
    const archived = allItems.filter((habit) => Boolean(habit.archivedAt));
    items.sort((a, b) => a.name.localeCompare(b.name, "es"));
    setHabits(items); setArchivedHabits(archived); setTodayEntries(entries); setAllHabitEntries(history);
    setSelectedHistoryHabitId((current) => items.some((habit) => habit.id === current) ? current : items[0]?.id || "");
    if (!habitReflection) {
      const selected = items.find((habit) => habit.id === selectedHistoryHabitId) ?? items[0];
      setHabitReflection(history.find((entry) => entry.habitId === selected?.id && entry.date === date)?.reflection ?? "");
    }
  }

  useEffect(() => {
    savePreferences(preferences);
  }, [preferences]);

  useEffect(() => {
    if (!unlocked) return;
    void purgeExpiredTrash().then(refreshDeleted).catch(() => setMessage("No se pudo revisar la papelera."));
    void refreshTasks().catch(() => setMessage("No se pudieron cargar tus tareas."));
    void refreshHabits().catch(() => setMessage("No se pudieron cargar tus hábitos."));
    void refreshEvents().catch(() => setMessage("No se pudieron cargar tus eventos."));
    void refreshNotes().catch(() => setMessage("No se pudieron cargar tus notas."));
    void refreshJournal().catch(() => setMessage("No se pudo cargar tu diario."));
    void refreshProjects().catch(() => setMessage("No se pudieron cargar tus proyectos."));
    void refreshTemplates().catch(() => setMessage("No se pudieron cargar las plantillas."));
    void requestPersistentStorage();
  }, [unlocked]);

  const pending = useMemo(() => tasks.filter((task) => !task.completed && !task.archivedAt && !task.deletedAt).length, [tasks]);
  const completed = tasks.filter((task) => task.completed && !task.archivedAt && !task.deletedAt).length;
  const visibleTasks = useMemo(() => tasks.filter((task) => {
    const matchesFilter = (filter === "all" && !task.archivedAt) ||
      (filter === "pending" && !task.completed && !task.archivedAt) ||
      (filter === "completed" && task.completed && !task.archivedAt) ||
      (filter === "archived" && Boolean(task.archivedAt));
    const matchesSearch = task.title.toLocaleLowerCase("es").includes(search.trim().toLocaleLowerCase("es")) ||
      task.tags.some((tag) => tag.toLocaleLowerCase("es").includes(search.trim().toLocaleLowerCase("es")));
    return matchesFilter && matchesSearch;
  }), [tasks, filter, search]);

  function resetTaskForm() {
    setTitle("");
    setDueDate("");
    setPriority("medium");
    setTaskTags("");
    setTaskParentId("");
    setTaskDependencies([]);
    setTaskProjectId("");
    setEditingId(null);
  }

  function beginEdit(task: Task) {
    setTitle(task.title);
    setDueDate(task.dueDate ?? "");
    setPriority(task.priority);
    setTaskTags(task.tags.join(", "));
    setTaskParentId(task.parentId ?? "");
    setTaskDependencies(task.dependsOn);
    setTaskProjectId(task.projectId ?? "");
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
        await updateTask(current, { title: cleanTitle, dueDate: dueDate || undefined, priority, tags: [...new Set(taskTags.split(",").map((tag) => tag.trim()).filter(Boolean))], parentId: taskParentId || undefined, projectId: taskProjectId || undefined, dependsOn: taskDependencies });
        setMessage("Cambios guardados.");
      } else {
        await createTask(cleanTitle, { dueDate: dueDate || undefined, priority, tags: [...new Set(taskTags.split(",").map((tag) => tag.trim()).filter(Boolean))], parentId: taskParentId || undefined, projectId: taskProjectId || undefined, dependsOn: taskDependencies });
        setMessage("Tarea guardada en este iPhone.");
      }
      resetTaskForm();
      await refreshTasks();
      await refreshProjects();
    } catch {
      setMessage("No se pudo guardar la tarea. Inténtalo otra vez.");
    } finally {
      setBusy(false);
    }
  }

  async function favoriteTask(task: Task) { await toggleFavoriteTask(task); await refreshTasks(); }
  async function archiveTaskItem(task: Task) {
    if (task.archivedAt) await unarchiveTask(task);
    else await archiveTask(task);
    await refreshTasks();
  }
  async function restoreDeletedTask(item: TrashItem) { await restoreTrashItem(item); await refreshDeleted(); await refreshTasks(); await refreshNotes(); await refreshHabits(); await refreshEvents(); await refreshProjects(); }

  async function changeTask(task: Task) {
    try {
      await toggleTask(task);
      await refreshTasks();
      await refreshProjects();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo actualizar la tarea.");
    }
  }

  async function removeTask(task: Task) {
    if (!window.confirm("¿Eliminar esta tarea?")) return;
    try {
      await deleteTask(task);
      await refreshTasks();
      await refreshDeleted();
      await refreshProjects();
      if (editingId === task.id) resetTaskForm();
      setMessage("Tarea eliminada.");
    } catch {
      setMessage("No se pudo eliminar la tarea.");
    }
  }

  function resetEventForm(date = selectedDate) {
    setEventTitle("");
    setEventStartDate(date);
    setEventStartTime("");
    setEventEndDate("");
    setEventEndTime("");
    setEventLocation("");
    setEventDescription("");
    setEventRecurrence("none");
    setEditingEventId(null);
  }

  async function saveCalendarEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!eventTitle.trim() || !eventStartDate || busy) return;
    setBusy(true);
    try {
      const changes = {
        title: eventTitle.trim(),
        startDate: eventStartDate,
        startTime: eventStartTime || undefined,
        endDate: eventEndDate || undefined,
        endTime: eventEndTime || undefined,
        location: eventLocation.trim() || undefined,
        description: eventDescription.trim() || undefined,
        recurrence: eventRecurrence
      };
      if (editingEventId) {
        const current = events.find((item) => item.id === editingEventId);
        if (!current) throw new Error("El evento ya no existe.");
        await updateCalendarEvent(current, changes);
        setMessage("Evento actualizado.");
      } else {
        await createCalendarEvent(changes);
        setMessage("Evento guardado en este dispositivo.");
      }
      setSelectedDate(eventStartDate);
      resetEventForm(eventStartDate);
      await refreshEvents();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo guardar el evento.");
    } finally {
      setBusy(false);
    }
  }

  function beginEditEvent(event: CalendarEvent) {
    setEventTitle(event.title);
    setEventStartDate(event.startDate);
    setEventStartTime(event.startTime ?? "");
    setEventEndDate(event.endDate ?? "");
    setEventEndTime(event.endTime ?? "");
    setEventLocation(event.location ?? "");
    setEventDescription(event.description ?? "");
    setEventRecurrence(event.recurrence);
    setEditingEventId(event.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function removeCalendarEvent(event: CalendarEvent) {
    if (!window.confirm("¿Eliminar este evento?")) return;
    try {
      await deleteCalendarEvent(event);
      await refreshEvents();
      await refreshDeleted();
      if (editingEventId === event.id) resetEventForm();
      setMessage("Evento eliminado.");
    } catch {
      setMessage("No se pudo eliminar el evento.");
    }
  }

  const selectedHistoryHabit = habits.find((habit) => habit.id === selectedHistoryHabitId);
  const habitHistoryDays = selectedHistoryHabit ? Array.from({length:30},(_,index)=>{
    const date=addDays(localDateISO(),index-29);
    const weekday=new Date(date+"T12:00:00").getDay();
    return {date,scheduled:selectedHistoryHabit.weekdays.includes(weekday),completed:allHabitEntries.some((entry)=>entry.habitId===selectedHistoryHabit.id&&entry.date===date&&entry.completed)};
  }) : [];
  const habitStreak = selectedHistoryHabit ? (()=>{let count=0;for(let offset=0;offset<365;offset++){const date=addDays(localDateISO(),-offset);const weekday=new Date(date+"T12:00:00").getDay();if(!selectedHistoryHabit.weekdays.includes(weekday))continue;if(!allHabitEntries.some((entry)=>entry.habitId===selectedHistoryHabit.id&&entry.date===date&&entry.completed))break;count++;}return count;})() : 0;

  function resetHabitForm() {
    setHabitName("");
    setHabitWeekdays([1, 2, 3, 4, 5]);
    setHabitPausedUntil("");
    setEditingHabitId(null);
  }

  async function saveHabit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = habitName.trim();
    if (!cleanName || habitWeekdays.length === 0 || busy) return;
    setBusy(true);
    try {
      if (editingHabitId) {
        const current = habits.find((habit) => habit.id === editingHabitId);
        if (!current) throw new Error("El hábito ya no existe.");
        await updateHabit(current, { name: cleanName, weekdays: habitWeekdays, pausedUntil: habitPausedUntil || undefined });
        setMessage("Hábito actualizado.");
      } else {
        await createHabit(cleanName, habitWeekdays, habitPausedUntil || undefined);
        setMessage("Hábito creado.");
      }
      resetHabitForm();
      await refreshHabits();
    } catch {
      setMessage("No se pudo guardar el hábito.");
    } finally {
      setBusy(false);
    }
  }

  function beginEditHabit(habit: Habit) {
    setHabitName(habit.name);
    setHabitWeekdays(habit.weekdays);
    setHabitPausedUntil(habit.pausedUntil ?? "");
    setEditingHabitId(habit.id);
  }

  async function archiveHabitItem(habit: Habit) {
    try { await archiveHabit(habit); await refreshHabits(); setMessage("Hábito archivado."); }
    catch { setMessage("No se pudo archivar el hábito."); }
  }

  async function restoreArchivedHabit(habit: Habit) {
    try { await unarchiveHabit(habit); await refreshHabits(); setMessage("Hábito restaurado."); }
    catch { setMessage("No se pudo restaurar el hábito."); }
  }

  async function removeHabit(habit: Habit) {
    if (!window.confirm("¿Eliminar este hábito? Se conservará su historial en los respaldos.")) return;
    try {
      await deleteHabit(habit);
      await refreshHabits();
      await refreshDeleted();
      if (editingHabitId === habit.id) resetHabitForm();
      setMessage("Hábito eliminado.");
    } catch {
      setMessage("No se pudo eliminar el hábito.");
    }
  }

  async function markHabitToday(habit: Habit) {
    try {
      await toggleHabitEntry(habit.id, localDateISO());
      await refreshHabits();
    } catch {
      setMessage("No se pudo actualizar el registro del hábito.");
    }
  }

  async function exportEncryptedBackup() {
    const passphrase = window.prompt("Crea una contraseña para cifrar el respaldo (mínimo 12 caracteres).");
    if (!passphrase) return;
    if (passphrase.length < 12) { setMessage("Usa una contraseña de al menos 12 caracteres."); return; }
    const confirmation = window.prompt("Repite la contraseña del respaldo.");
    if (confirmation !== passphrase) { setMessage("Las contraseñas no coinciden."); return; }
    setBusy(true);
    try { await downloadBackup(passphrase); setLastBackupAt(getLastBackupAt()); setMessage("Respaldo cifrado preparado. Guarda también la contraseña: no se puede recuperar."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "No se pudo exportar el respaldo."); }
    finally { setBusy(false); }
  }

  async function importBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !window.confirm("Restaurar reemplazará los datos actuales de este iPhone. ¿Continuar?")) return;
    const encrypted = file.name.toLocaleLowerCase("es").endsWith(".lifeos");
    const passphrase = encrypted ? (window.prompt("Introduce la contraseña de este respaldo cifrado.") ?? undefined) : undefined;
    if (encrypted && !passphrase) return;
    setBusy(true);
    try {
      await restoreBackup(file, passphrase);
      await refreshTasks();
      await refreshHabits();
      await refreshEvents();
      await refreshNotes();
      await refreshJournal();
      await refreshDeleted();
      await refreshProjects();
      resetTaskForm();
      resetHabitForm();
      setMessage("Respaldo restaurado correctamente.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo restaurar el respaldo.");
    } finally {
      setBusy(false);
    }
  }

  async function submitPinSetup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pinInput !== pinConfirmation) { setPinError("Los PIN no coinciden."); return; }
    setBusy(true); setPinError("");
    try {
      const recovery = await setupSecurityPin(pinInput);
      setRecoveryCode(recovery); setShowRecoveryDialog(true);
      setSecurityConfigured(true); setUnlocked(true); setPinInput(""); setPinConfirmation("");
      setMessage("Protección activada. Notas y diario pedirán el PIN al entrar.");
    } catch (error) { setPinError(error instanceof Error ? error.message : "No se pudo activar la protección."); }
    finally { setBusy(false); }
  }

  async function submitPinUnlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setPinError("");
    try { await unlockSecurityPin(pinInput); setUnlocked(true); setPinInput(""); setTab("home"); }
    catch (error) { setPinError(error instanceof Error ? error.message : "PIN incorrecto."); }
    finally { setBusy(false); }
  }

  async function submitPinRecovery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (recoveryNewPin !== recoveryPinConfirmation) { setPinError("Los PIN no coinciden."); return; }
    setBusy(true); setPinError("");
    try {
      const newRecovery = await resetSecurityPinWithRecovery(recoveryInput, recoveryNewPin);
      setRecoveryCode(newRecovery); setShowRecoveryDialog(true); setSecurityConfigured(true); setUnlocked(true);
      setRecoveryInput(""); setRecoveryNewPin(""); setRecoveryPinConfirmation(""); setShowRecoveryForm(false); setTab("home");
      setMessage("PIN recuperado. Guarda el nuevo código de recuperación.");
    } catch (error) { setPinError(error instanceof Error ? error.message : "No se pudo recuperar el PIN."); }
    finally { setBusy(false); }
  }

  async function submitPinChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (newPin !== newPinConfirmation) { setPinError("Los PIN nuevos no coinciden."); return; }
    setBusy(true); setPinError("");
    try {
      const newRecovery = await changeSecurityPin(currentPin, newPin);
      setRecoveryCode(newRecovery); setShowRecoveryDialog(true); setCurrentPin(""); setNewPin(""); setNewPinConfirmation("");
      setMessage("PIN cambiado. Guarda el nuevo código de recuperación.");
    } catch (error) { setPinError(error instanceof Error ? error.message : "No se pudo cambiar el PIN."); }
    finally { setBusy(false); }
  }

  function lockApp() {
    lockSecurity(); setUnlocked(false); setTab("home");
    setNotes([]); setJournalEntries([]); setAllHabitEntries([]);
    setNoteTitle(""); setNoteContent(""); setJournalTitle(""); setJournalContent(""); setHabitReflection(""); setGlobalQuery("");
  }

  function navigateTo(next: Tab) {
    if (securityConfigured && (next === "notes" || next === "journal")) {
      setSectionPinPrompt(next); setSectionPinInput(""); setSectionPinError("");
    } else setTab(next);
  }

  async function submitSectionUnlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!sectionPinPrompt) return;
    setBusy(true); setSectionPinError("");
    try {
      await unlockSecurityPin(sectionPinInput);
      setTab(sectionPinPrompt); setSectionPinPrompt(null); setSectionPinInput("");
    } catch (error) { setSectionPinError(error instanceof Error ? error.message : "PIN incorrecto."); }
    finally { setBusy(false); }
  }

  async function saveCurrentTaskTemplate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!templateName.trim() || !title.trim() || busy) return;
    setBusy(true);
    try {
      await createTaskTemplate(templateName, title, priority, [...new Set(taskTags.split(",").map((tag)=>tag.trim()).filter(Boolean))]);
      setTemplateName(""); await refreshTemplates(); setMessage("Plantilla guardada.");
    } catch { setMessage("No se pudo guardar la plantilla."); }
    finally { setBusy(false); }
  }

  function applyTaskTemplate(template: TaskTemplate) {
    setTitle(template.title); setPriority(template.priority); setTaskTags(template.tags.join(", "));
    setDueDate(""); setTaskParentId(""); setTaskDependencies([]); setTaskProjectId("");
    setEditingId(null); setTab("tasks"); window.scrollTo({top:0,behavior:"smooth"});
  }

  function openGlobalResult(result: GlobalResult) {
    if (result.type === "task") { const item=tasks.find((x)=>x.id===result.id); if(item) beginEdit(item); }
    else if (result.type === "event") { const item=events.find((x)=>x.id===result.id); if(item){setTab("calendar");beginEditEvent(item);} }
    else if (result.type === "note") { const item=notes.find((x)=>x.id===result.id); if(item){setNoteTitle(item.title);setNoteContent(item.content);setNoteTags(item.tags.join(", "));setEditingNoteId(item.id);navigateTo("notes");} }
    else if (result.type === "habit") { const item=habits.find((x)=>x.id===result.id); if(item){beginEditHabit(item);setTab("habits");} }
    else setTab("projects");
  }

  async function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!noteTitle.trim() || busy) return;
    setBusy(true);
    try {
      const tags = [...new Set(noteTags.split(",").map((tag) => tag.trim()).filter(Boolean))];
      if (editingNoteId) {
        const current = notes.find((note) => note.id === editingNoteId);
        if (!current) throw new Error("La nota ya no existe.");
        await updateNote(current, { title: noteTitle, content: noteContent, tags, favorite: current.favorite });
      } else await createNote(noteTitle, noteContent, tags);
      setNoteTitle(""); setNoteContent(""); setNoteTags(""); setEditingNoteId(null);
      await refreshNotes(); setMessage("Nota guardada localmente.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "No se pudo guardar la nota."); }
    finally { setBusy(false); }
  }

  async function saveGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!goalTitle.trim() || busy) return;
    setBusy(true);
    try {
      if (editingGoalId) {
        const current = goals.find((goal) => goal.id === editingGoalId);
        if (!current) throw new Error("El objetivo ya no existe.");
        await updateGoal(current, { title: goalTitle.trim(), description: goalDescription, targetDate: goalDate || undefined });
      } else await createGoal(goalTitle.trim(), goalDescription, goalDate || undefined);
      setGoalTitle(""); setGoalDescription(""); setGoalDate(""); setEditingGoalId(null);
      await refreshProjects(); setMessage(editingGoalId ? "Objetivo actualizado." : "Objetivo creado.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "No se pudo guardar el objetivo."); }
    finally { setBusy(false); }
  }

  async function saveProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!projectTitle.trim() || busy) return;
    setBusy(true);
    try {
      if (editingProjectId) {
        const current = projects.find((item) => item.project.id === editingProjectId)?.project;
        if (!current) throw new Error("El proyecto ya no existe.");
        await updateProject(current, { title: projectTitle.trim(), description: projectDescription, goalId: projectGoalId || undefined });
      } else await createProject(projectTitle.trim(), projectDescription, projectGoalId || undefined);
      setProjectTitle(""); setProjectDescription(""); setProjectGoalId(""); setEditingProjectId(null);
      await refreshProjects(); setMessage(editingProjectId ? "Proyecto actualizado." : "Proyecto creado.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "No se pudo guardar el proyecto."); }
    finally { setBusy(false); }
  }

  async function removeGoal(goal: Goal) {
    if (!window.confirm("¿Enviar este objetivo a la papelera? Sus proyectos seguirán disponibles.")) return;
    try { await deleteGoal(goal); await refreshProjects(); await refreshDeleted(); setMessage("Objetivo enviado a la papelera."); }
    catch { setMessage("No se pudo eliminar el objetivo."); }
  }

  async function removeProject(project: ProjectSummary["project"]) {
    if (!window.confirm("¿Enviar este proyecto a la papelera? Sus tareas se conservarán.")) return;
    try { await deleteProject(project); await refreshProjects(); await refreshDeleted(); setMessage("Proyecto enviado a la papelera."); }
    catch { setMessage("No se pudo eliminar el proyecto."); }
  }

  function editGoal(goal: Goal) {
    setGoalTitle(goal.title); setGoalDescription(goal.description ?? ""); setGoalDate(goal.targetDate ?? ""); setEditingGoalId(goal.id);
  }

  function editProject(project: ProjectSummary["project"]) {
    setProjectTitle(project.title); setProjectDescription(project.description ?? ""); setProjectGoalId(project.goalId ?? ""); setEditingProjectId(project.id);
  }

  async function saveJournal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await saveJournalEntry(journalDate, journalTitle, journalContent);
      await refreshJournal(); setMessage("Entrada del diario guardada.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "No se pudo guardar el diario."); }
    finally { setBusy(false); }
  }

  const weeklyEvents = weekDates(selectedDate).flatMap((date) =>
    events.filter((event) => eventOccursOn(event, date)).map((event) => ({ event, occurrenceDate: date }))
  ).sort((a,b)=>a.occurrenceDate.localeCompare(b.occurrenceDate)||(a.event.startTime??"").localeCompare(b.event.startTime??""));
  const upcomingEvents = events.map((event) => ({ event, occurrenceDate: nextOccurrenceDate(event, selectedDate) }))
    .filter((item): item is { event: CalendarEvent; occurrenceDate: string } => item.occurrenceDate !== null)
    .sort((a,b)=>a.occurrenceDate.localeCompare(b.occurrenceDate)||(a.event.startTime??"").localeCompare(b.event.startTime??""))
    .slice(0,20);

  const globalResults: GlobalResult[] = (() => {
    const query=globalQuery.trim().toLocaleLowerCase("es");
    if(!query)return [];
    const matches=(value:string)=>value.toLocaleLowerCase("es").includes(query);
    return [
      ...tasks.filter((x)=>!x.deletedAt&&!x.archivedAt&&(matches(x.title)||x.tags.some(matches))).map((x)=>({type:"task" as const,id:x.id,title:x.title,detail:"Tarea"})),
      ...events.filter((x)=>!x.deletedAt&&(matches(x.title)||matches(x.location??"")||matches(x.description??""))).map((x)=>({type:"event" as const,id:x.id,title:x.title,detail:"Agenda"})),
      ...(securityConfigured ? [] : notes.filter((x)=>matches(x.title)||x.tags.some(matches)).map((x)=>({type:"note" as const,id:x.id,title:x.title,detail:"Nota"}))),
      ...habits.filter((x)=>matches(x.name)).map((x)=>({type:"habit" as const,id:x.id,title:x.name,detail:"Hábito"})),
      ...projects.filter((x)=>matches(x.project.title)||matches(x.project.description??"")).map((x)=>({type:"project" as const,id:x.project.id,title:x.project.title,detail:"Proyecto"})),
      ...goals.filter((x)=>matches(x.title)||matches(x.description??"")).map((x)=>({type:"goal" as const,id:x.id,title:x.title,detail:"Objetivo"}))
    ].slice(0,30);
  })();

  if (!unlocked) return <div className={`shell theme-${preferences.theme} security-shell`}>
    <main className="security-screen"><div className="security-mark"><Settings2 size={24}/></div><p className="eyebrow">PROTECCIÓN ACTIVADA</p><h1>LifeOS bloqueado<span>.</span></h1><p className="muted">Ingresa tu PIN para descifrar tus datos locales.</p>
      {!showRecoveryForm ? <><form className="writing-form" onSubmit={submitPinUnlock}><label>PIN<input type="password" inputMode="numeric" autoComplete="current-password" pattern="[0-9]{8,12}" maxLength={12} value={pinInput} onChange={(e)=>setPinInput(e.target.value)} required placeholder="8 a 12 dígitos"/></label><button className="primary" type="submit" disabled={busy||pinInput.length<8}>Desbloquear</button>{pinError&&<p className="security-error" role="alert">{pinError}</p>}</form><button className="text-button" onClick={()=>{setShowRecoveryForm(true);setPinError("");}}>¿Olvidaste el PIN?</button></> : <form className="writing-form" onSubmit={submitPinRecovery}><h2>Recuperar acceso</h2><p className="muted">Usa el código de recuperación que guardaste al activar la protección.</p><label>Código de recuperación<input value={recoveryInput} onChange={(e)=>setRecoveryInput(e.target.value)} required autoCapitalize="none" /></label><label>Nuevo PIN<input type="password" inputMode="numeric" pattern="[0-9]{8,12}" maxLength={12} value={recoveryNewPin} onChange={(e)=>setRecoveryNewPin(e.target.value)} required /></label><label>Repetir PIN<input type="password" inputMode="numeric" pattern="[0-9]{8,12}" maxLength={12} value={recoveryPinConfirmation} onChange={(e)=>setRecoveryPinConfirmation(e.target.value)} required /></label><button className="primary" type="submit" disabled={busy||recoveryNewPin.length<8||recoveryInput.length<20}>Restablecer PIN</button><button type="button" className="cancel-edit" onClick={()=>{setShowRecoveryForm(false);setPinError("");}}>Volver</button>{pinError&&<p className="security-error" role="alert">{pinError}</p>}</form>}
    </main>
  </div>;

  return <div className={`shell theme-${preferences.theme}`} data-font-size={preferences.fontSize} data-reduce-motion={preferences.reduceMotion}>
    <a className="skip-link" href="#main-content">Saltar al contenido principal</a>
    <header className="topbar">
      <div className="brand-icon" aria-hidden="true">L</div>
      <b>lifeos</b>
      <button className="icon-button" onClick={() => setTab("settings")} aria-label="Configuración"><Settings2 /></button>
    </header>
    <main className="content" id="main-content" tabIndex={-1}>
      {tab === "home" && <>
        <p className="eyebrow">{dateLabel()}</p>
        <h1>Tu día, <span>a tu ritmo.</span></h1>
        <p className="muted intro">Un espacio claro para ordenar lo que importa.</p>
        {(!lastBackupAt || Date.now()-Date.parse(lastBackupAt)>30*24*60*60*1000) && <section className="backup-reminder"><div><b>{lastBackupAt ? "Ya toca hacer un respaldo" : "Todavía no tienes un respaldo"}</b><p>{lastBackupAt ? "Tu último respaldo fue el "+new Date(lastBackupAt).toLocaleDateString("es-CL")+". Protege tus datos con una copia cifrada." : "Haz una copia cifrada para poder recuperar tus datos si pierdes este dispositivo."}</p></div><button onClick={()=>setTab("settings")}>Crear respaldo</button></section>}
        <section className="quick-access" aria-label="Accesos rápidos">
          <button onClick={() => { resetTaskForm(); setTab("tasks"); }}><Plus size={16} /><span>Nueva tarea</span></button>
          <button onClick={() => setTab("habits")}><Sparkles size={16} /><span>Hábitos</span></button>
          <button onClick={() => setTab("calendar")}><CalendarDays size={16} /><span>Agenda</span></button>
        </section>
        <section className="summary" aria-label="Resumen de tareas">
          <div><small>PENDIENTES</small><strong>{pending}</strong><p>{completed} completadas</p></div>
          <Sparkles className="sparkle" aria-hidden="true" />
        </section>
        <div className="section-title"><h2>Próximas tareas</h2><button onClick={() => setTab("tasks")}>Ver todas</button></div>
        <TaskList tasks={tasks.filter((task) => !task.completed && !task.archivedAt).slice(0, 4)} onToggle={changeTask} onEdit={beginEdit} onDelete={removeTask} onFavorite={favoriteTask} onArchive={archiveTaskItem} />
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
          <label>Etiquetas<input value={taskTags} onChange={(e) => setTaskTags(e.target.value)} placeholder="estudio, personal" /></label>
          <label>Subtarea de<select value={taskParentId} onChange={(e) => setTaskParentId(e.target.value)}><option value="">Ninguna (tarea principal)</option>{tasks.filter((item) => !item.deletedAt && !item.archivedAt && item.id !== editingId).map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
          <label>Proyecto<select value={taskProjectId} onChange={(e) => setTaskProjectId(e.target.value)}><option value="">Sin proyecto</option>{projects.map(({project})=><option key={project.id} value={project.id}>{project.title}</option>)}</select></label>
          <label>Depende de<select multiple value={taskDependencies} onChange={(e) => setTaskDependencies(Array.from(e.target.selectedOptions, (option) => option.value))}>{tasks.filter((item) => !item.deletedAt && !item.archivedAt && item.id !== editingId).map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
        </div>
        {editingId && <button className="cancel-edit" onClick={resetTaskForm}><X size={14} /> Cancelar edición</button>}
        <div className="task-tools">
          <div className="search-box"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar tareas" aria-label="Buscar tareas" /></div>
          <div className="filters" role="group" aria-label="Filtrar tareas">
            <button className={filter === "all" ? "selected" : ""} onClick={() => setFilter("all")}>Todas</button>
            <button className={filter === "pending" ? "selected" : ""} onClick={() => setFilter("pending")}>Pendientes</button>
            <button className={filter === "completed" ? "selected" : ""} onClick={() => setFilter("completed")}>Hechas</button>
            <button className={filter === "archived" ? "selected" : ""} onClick={() => setFilter("archived")}>Archivo</button>
          </div>
        </div>
        <TaskList tasks={visibleTasks} onToggle={changeTask} onEdit={beginEdit} onDelete={removeTask} onFavorite={favoriteTask} onArchive={archiveTaskItem} />
        <section className="preferences-panel template-panel">
          <h2>Plantillas de tareas</h2>
          <form onSubmit={saveCurrentTaskTemplate}>
            <label className="preference-row">Nombre de la plantilla<input value={templateName} onChange={(e)=>setTemplateName(e.target.value)} maxLength={100} placeholder="Ej. Preparar prueba" /></label>
            <button className="primary" type="submit" disabled={!templateName.trim()||!title.trim()||busy}>Guardar tarea actual como plantilla</button>
          </form>
          {taskTemplates.map((template)=><div className="trash-row" key={template.id}><span>{template.name}</span><button onClick={()=>applyTaskTemplate(template)}>Usar</button><button onClick={()=>void deleteTaskTemplate(template).then(refreshTemplates)}>Eliminar</button></div>)}
        </section>
      </>}
      {tab === "calendar" && <>
        <p className="eyebrow">PLANIFICACIÓN</p>
        <h1>Mi agenda<span>.</span></h1>
        <p className="muted intro">Tus fechas importantes, ordenadas en un solo lugar.</p>
        <form className="event-form" onSubmit={saveCalendarEvent}>
          <h2>{editingEventId ? "Editar evento" : "Nuevo evento"}</h2>
          <label className="sr-only" htmlFor="event-title">Nombre del evento</label>
          <input id="event-title" value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} maxLength={160} placeholder="¿Qué tienes en mente?" required />
          <div className="event-fields">
            <label>Fecha<input type="date" value={eventStartDate} onChange={(e) => setEventStartDate(e.target.value)} required /></label>
            <label>Hora (opcional)<input type="time" value={eventStartTime} onChange={(e) => setEventStartTime(e.target.value)} /></label>
            <label>Fin (opcional)<input type="date" value={eventEndDate} onChange={(e) => setEventEndDate(e.target.value)} /></label>
            <label>Hora de fin<input type="time" value={eventEndTime} onChange={(e) => setEventEndTime(e.target.value)} /></label>
          </div>
          <label className="event-label">Ubicación<input value={eventLocation} onChange={(e) => setEventLocation(e.target.value)} maxLength={180} placeholder="Dónde será (opcional)" /></label>
          <label className="event-label">Descripción<textarea value={eventDescription} onChange={(e) => setEventDescription(e.target.value)} maxLength={2000} rows={2} placeholder="Detalles (opcional)" /></label>
          <label className="event-label">Repetición<select value={eventRecurrence} onChange={(e) => setEventRecurrence(e.target.value as CalendarEvent["recurrence"])}><option value="none">No se repite</option><option value="daily">Cada día</option><option value="weekly">Cada semana</option><option value="monthly">Cada mes</option><option value="yearly">Cada año</option></select></label>
          <div className="event-actions"><button className="primary" type="submit" disabled={!eventTitle.trim() || busy}>{editingEventId ? "Guardar cambios" : "Crear evento"}</button>{editingEventId && <button type="button" className="cancel-edit" onClick={() => resetEventForm()}>Cancelar</button>}</div>
        </form>
        <div className="calendar-toolbar" role="group" aria-label="Vista de agenda">
          {(["month", "week", "day", "upcoming"] as CalendarView[]).map((view) => <button key={view} className={calendarView === view ? "selected" : ""} onClick={() => setCalendarView(view)}>{view === "month" ? "Mes" : view === "week" ? "Semana" : view === "day" ? "Día" : "Próximos"}</button>)}
        </div>
        {calendarView !== "upcoming" && <div className="calendar-heading">
          <button aria-label="Anterior" onClick={() => setSelectedDate(calendarView === "month" ? monthShift(selectedDate, -1) : addDays(selectedDate, calendarView === "week" ? -7 : -1))}>‹</button>
          <b>{new Intl.DateTimeFormat("es-CL", { month: "long", year: "numeric" }).format(new Date(selectedDate + "T12:00:00"))}</b>
          <button aria-label="Siguiente" onClick={() => setSelectedDate(calendarView === "month" ? monthShift(selectedDate, 1) : addDays(selectedDate, calendarView === "week" ? 7 : 1))}>›</button>
        </div>}
        {calendarView === "month" && <div className="month-grid">
          {["L", "M", "X", "J", "V", "S", "D"].map((day) => <span className="calendar-weekday" key={day}>{day}</span>)}
          {monthGrid(selectedDate).map((date) => <button key={date} className={["calendar-day", date === selectedDate ? "selected" : "", date.slice(0, 7) !== selectedDate.slice(0, 7) ? "outside" : ""].join(" ")} onClick={() => setSelectedDate(date)}><span>{Number(date.slice(-2))}</span>{events.some((item) => eventOccursOn(item, date)) && <i />}</button>)}
        </div>}
        {calendarView === "week" && <div className="week-strip">{Array.from({ length: 7 }, (_, i) => {
          const d = new Date(selectedDate + "T12:00:00");
          d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + i);
          const date = localDateFromDate(d);
          return <button key={date} className={date === selectedDate ? "selected" : ""} onClick={() => setSelectedDate(date)}><small>{["D", "L", "M", "X", "J", "V", "S"][d.getDay()]}</small><b>{d.getDate()}</b><i>{events.some((item) => eventOccursOn(item, date)) ? "•" : ""}</i></button>;
        })}</div>}
        {calendarView === "day" && <p className="selected-date">{new Intl.DateTimeFormat("es-CL", { weekday: "long", day: "numeric", month: "long" }).format(new Date(selectedDate + "T12:00:00"))}</p>}
        <div className="section-title"><h2>{calendarView === "upcoming" ? "Próximos eventos" : calendarView === "week" ? "Eventos de la semana" : "Eventos del día"}</h2><span className="muted small-count">{calendarView === "upcoming" ? upcomingEvents.length : calendarView === "week" ? weeklyEvents.length : events.filter((item) => eventOccursOn(item, selectedDate)).length}</span></div>
        {calendarView === "week" ? <WeeklySchedule dates={weekDates(selectedDate)} events={weeklyEvents} onEdit={beginEditEvent} onDelete={removeCalendarEvent} /> : <CalendarEventList
          events={calendarView === "upcoming" ? upcomingEvents : events.filter((event) => eventOccursOn(event, selectedDate)).map((event) => ({ event, occurrenceDate: selectedDate }))}
          onEdit={beginEditEvent}
          onDelete={removeCalendarEvent}
        />}
      </>}
      {tab === "habits" && <>
        <p className="eyebrow">CONSTANCIA</p>
        <h1>Mis hábitos<span>.</span></h1>
        <p className="muted intro">Registra tus pequeños avances, día a día.</p>
        <form className="habit-form" onSubmit={saveHabit}>
          <label className="sr-only" htmlFor="habit-name">Nombre del hábito</label>
          <input id="habit-name" value={habitName} onChange={(event) => setHabitName(event.target.value)} maxLength={100} placeholder="Ej. Leer 15 minutos" required />
          <p className="field-caption">Días de la semana</p>
          <label className="event-label">Pausar hasta (opcional)<input type="date" value={habitPausedUntil} onChange={(e) => setHabitPausedUntil(e.target.value)} /></label>
          <div className="weekday-picker" role="group" aria-label="Días programados">
            {WEEKDAYS.map((day) => <button type="button" key={day.value} className={habitWeekdays.includes(day.value) ? "weekday selected" : "weekday"} aria-pressed={habitWeekdays.includes(day.value)} onClick={() => setHabitWeekdays((current) => current.includes(day.value) ? current.filter((value) => value !== day.value) : [...current, day.value])}>{day.label}</button>)}
          </div>
          <div className="habit-form-actions"><button className="primary" type="submit" disabled={!habitName.trim() || habitWeekdays.length === 0 || busy}>{editingHabitId ? "Guardar cambios" : "Crear hábito"}</button>{editingHabitId && <button type="button" className="cancel-edit" onClick={resetHabitForm}>Cancelar</button>}</div>
        </form>
        <div className="section-title"><h2>Tu seguimiento</h2><span className="muted small-count">{todayEntries.filter((entry) => entry.completed).length}/{habits.filter((habit) => habit.weekdays.includes(new Date().getDay())).length} hoy</span></div>
        <HabitList habits={habits} entries={todayEntries} onToggle={markHabitToday} onEdit={beginEditHabit} onDelete={removeHabit} onArchive={archiveHabitItem} />
        {archivedHabits.length>0 && <section className="preferences-panel"><h2>Hábitos archivados</h2>{archivedHabits.map((habit)=><div className="trash-row" key={habit.id}><span>{habit.name}</span><button onClick={()=>void restoreArchivedHabit(habit)}>Restaurar</button></div>)}</section>}
        <section className="preferences-panel habit-history" aria-labelledby="habit-history-title">
          <h2 id="habit-history-title">Historial y estadísticas</h2>
          <label className="preference-row">Hábito
            <select value={selectedHistoryHabitId} onChange={(e) => {const id=e.target.value;setSelectedHistoryHabitId(id);setHabitReflection(allHabitEntries.find((entry)=>entry.habitId===id&&entry.date===localDateISO())?.reflection??"");}}>
              {habits.map((habit)=><option key={habit.id} value={habit.id}>{habit.name}</option>)}
            </select>
          </label>
          {selectedHistoryHabitId ? <>
            <div className="habit-stats">
              <div><strong>{habitHistoryDays.filter((day)=>day.completed).length}/30</strong><span>últimos 30 días</span></div>
              <div><strong>{habitStreak}</strong><span>racha actual</span></div>
            </div>
            <div className="habit-history-grid" aria-label="Historial de los últimos 30 días">
              {habitHistoryDays.map((day)=><span key={day.date} title={day.date} className={day.completed?"habit-history-day completed":day.scheduled?"habit-history-day scheduled":"habit-history-day"}>{day.date.slice(-2)}</span>)}
            </div>
            <form className="writing-form" onSubmit={async (e)=>{e.preventDefault();if(!selectedHistoryHabitId||busy)return;setBusy(true);try{await saveHabitReflection(selectedHistoryHabitId,localDateISO(),habitReflection);await refreshHabits();setMessage("Reflexión guardada.");}catch{setMessage("No se pudo guardar la reflexión.");}finally{setBusy(false);}}}>
              <label>Reflexión de hoy (opcional)<textarea value={habitReflection} onChange={(e)=>setHabitReflection(e.target.value)} maxLength={2000} rows={3} placeholder="¿Qué te ayudó o dificultó cumplir este hábito?" /></label>
              <button className="primary" type="submit" disabled={busy}>Guardar reflexión</button>
            </form>
          </> : <p className="muted">Crea un hábito para empezar a registrar su historial.</p>}
        </section>
      </>}
      {tab === "projects" && <>
        <p className="eyebrow">PLANIFICACIÓN A LARGO PLAZO</p><h1>Objetivos y proyectos<span>.</span></h1>
        <p className="muted intro">Divide lo que quieres lograr en proyectos y tareas concretas.</p>
        <form className="writing-form" onSubmit={saveGoal}>
          <h2>{editingGoalId ? "Editar objetivo" : "Nuevo objetivo"}</h2><label>Nombre<input value={goalTitle} onChange={(e)=>setGoalTitle(e.target.value)} maxLength={160} required placeholder="¿Qué quieres conseguir?" /></label>
          <label>Descripción<textarea value={goalDescription} onChange={(e)=>setGoalDescription(e.target.value)} maxLength={2000} rows={2} /></label>
          <label>Fecha objetivo<input type="date" value={goalDate} onChange={(e)=>setGoalDate(e.target.value)} /></label>
          <div className="event-actions"><button className="primary" type="submit" disabled={!goalTitle.trim()||busy}>{editingGoalId ? "Guardar cambios" : "Crear objetivo"}</button>{editingGoalId && <button type="button" className="cancel-edit" onClick={()=>{setEditingGoalId(null);setGoalTitle("");setGoalDescription("");setGoalDate("");}}>Cancelar</button>}</div>
        </form>
        <form className="writing-form" onSubmit={saveProject}>
          <h2>{editingProjectId ? "Editar proyecto" : "Nuevo proyecto"}</h2><label>Nombre<input value={projectTitle} onChange={(e)=>setProjectTitle(e.target.value)} maxLength={160} required placeholder="Nombre del proyecto" /></label>
          <label>Descripción<textarea value={projectDescription} onChange={(e)=>setProjectDescription(e.target.value)} maxLength={2000} rows={2} /></label>
          <label>Vincular a objetivo<select value={projectGoalId} onChange={(e)=>setProjectGoalId(e.target.value)}><option value="">Sin objetivo</option>{goals.map((goal)=><option key={goal.id} value={goal.id}>{goal.title}</option>)}</select></label>
          <div className="event-actions"><button className="primary" type="submit" disabled={!projectTitle.trim()||busy}>{editingProjectId ? "Guardar cambios" : "Crear proyecto"}</button>{editingProjectId && <button type="button" className="cancel-edit" onClick={()=>{setEditingProjectId(null);setProjectTitle("");setProjectDescription("");setProjectGoalId("");}}>Cancelar</button>}</div>
        </form>
        <div className="section-title"><h2>Proyectos activos</h2><span className="muted small-count">{projects.length}</span></div>
        {!projects.length?<div className="empty">Todavía no tienes proyectos.</div>:<ul className="note-list">{projects.map(({project,totalTasks,completedTasks,progress})=><li className="note-card" key={project.id}><b>{project.title}</b><p>{project.description||"Sin descripción"}</p>{project.goalId&&<small>Objetivo: {goals.find((g)=>g.id===project.goalId)?.title??"No disponible"}</small>}<div className="progress-track"><span style={{width:progress+"%"}} /></div><small>{completedTasks} de {totalTasks} tareas · {progress}% completado</small><div className="note-actions"><button onClick={()=>editProject(project)}>Editar</button><button onClick={()=>void removeProject(project)}>Eliminar</button></div></li>)}</ul>}
        <div className="section-title"><h2>Objetivos</h2></div>
        {!goals.length?<div className="empty">Crea un objetivo para darle dirección a tus proyectos.</div>:<ul className="note-list">{goals.map((goal)=><li className="note-card" key={goal.id}><b>{goal.title}</b><p>{goal.description||"Sin descripción"}{goal.targetDate?" · Fecha: "+goal.targetDate:""}</p><small>{projects.filter((p)=>p.project.goalId===goal.id).length} proyectos vinculados</small><div className="note-actions"><button onClick={()=>editGoal(goal)}>Editar</button><button onClick={()=>void removeGoal(goal)}>Eliminar</button></div></li>)}</ul>}
      </>}
      {tab === "notes" && <>
        <p className="eyebrow">IDEAS Y REFERENCIAS</p><h1>Mis notas<span>.</span></h1>
        <p className="muted intro">Apunta ideas y guárdalas en este dispositivo.</p>
        <form className="writing-form" onSubmit={saveNote}>
          <label>Título<input value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} maxLength={160} required placeholder="Título de la nota" /></label>
          <label>Contenido<textarea value={noteContent} onChange={(e) => setNoteContent(e.target.value)} maxLength={20000} rows={6} placeholder="Escribe lo que quieras recordar..." /></label>
          <label>Etiquetas, separadas por coma<input value={noteTags} onChange={(e) => setNoteTags(e.target.value)} placeholder="ideas, estudio, personal" /></label>
          <div className="event-actions"><button className="primary" type="submit" disabled={!noteTitle.trim() || busy}>{editingNoteId ? "Guardar cambios" : "Guardar nota"}</button>{editingNoteId && <button type="button" className="cancel-edit" onClick={() => {setEditingNoteId(null);setNoteTitle("");setNoteContent("");setNoteTags("");}}>Cancelar</button>}</div>
        </form>
        <div className="section-title"><h2>Tus notas</h2><span className="muted small-count">{notes.length}</span></div>
        {!notes.length ? <div className="empty">Todavía no tienes notas guardadas.</div> : <ul className="note-list">{notes.map((note) => <li className="note-card" key={note.id}><div><b>{note.title}</b><p>{note.content || "Sin contenido"}</p><small>{note.tags.join(" · ")}</small></div><div className="note-actions"><button onClick={() => {setNoteTitle(note.title);setNoteContent(note.content);setNoteTags(note.tags.join(", "));setEditingNoteId(note.id);window.scrollTo({top:0,behavior:"smooth"});}}>Editar</button><button onClick={() => void updateNote(note,{title:note.title,content:note.content,tags:note.tags,favorite:!note.favorite}).then(refreshNotes)}>{note.favorite ? "★" : "☆"}</button><button onClick={() => void archiveNote(note).then(refreshNotes)}>Archivar</button><button onClick={() => void deleteNote(note).then(async()=>{await refreshNotes();await refreshDeleted();})}>Eliminar</button></div></li>)}</ul>}
      </>}
      {tab === "notes" && archivedNotes.length>0 && <section className="preferences-panel"><h2>Notas archivadas</h2>{archivedNotes.map((note)=><div className="trash-row" key={note.id}><span>{note.title}</span><button onClick={()=>void unarchiveNote(note).then(refreshNotes)}>Restaurar</button></div>)}</section>}
      {tab === "journal" && <>
        <p className="eyebrow">ESPACIO PERSONAL</p><h1>Mi diario<span>.</span></h1>
        <p className="muted intro">Una entrada por día, guardada solo en este dispositivo.</p>
        <section className="journal-prompt" aria-live="polite">
          <small>IDEA PARA ESCRIBIR · OPCIONAL</small>
          <p>{JOURNAL_PROMPTS[journalPromptIndex]}</p>
          <div><button type="button" onClick={()=>setJournalPromptIndex((index)=>(index+1)%JOURNAL_PROMPTS.length)}>Otra pregunta</button><button type="button" onClick={()=>setJournalContent((current)=>current ? current+"\n\n"+JOURNAL_PROMPTS[journalPromptIndex]+"\n" : JOURNAL_PROMPTS[journalPromptIndex]+"\n")}>Usar en mi entrada</button></div>
        </section>
        <form className="writing-form" onSubmit={saveJournal}>
          <label>Fecha<input type="date" value={journalDate} onChange={(e) => {setJournalDate(e.target.value);const entry=journalEntries.find((item)=>item.date===e.target.value);setJournalTitle(entry?.title ?? "");setJournalContent(entry?.content ?? "");}} /></label>
          <label>Título (opcional)<input value={journalTitle} onChange={(e) => setJournalTitle(e.target.value)} maxLength={160} placeholder="Un título para hoy" /></label>
          <label>¿Cómo estuvo tu día?<textarea value={journalContent} onChange={(e) => setJournalContent(e.target.value)} maxLength={20000} rows={8} placeholder="Escribe libremente. No hay respuestas correctas..." /></label>
          <button className="primary" type="submit" disabled={busy}>Guardar entrada</button>
        </form>
        <div className="section-title"><h2>Entradas anteriores</h2><span className="muted small-count">{journalEntries.length}</span></div>
        <ul className="note-list">{journalEntries.slice(0,20).map((entry)=><li className="note-card" key={entry.id}><button className="journal-entry" onClick={()=>{setJournalDate(entry.date);setJournalTitle(entry.title ?? "");setJournalContent(entry.content);window.scrollTo({top:0,behavior:"smooth"});}}><b>{entry.date}{entry.title ? " · "+entry.title : ""}</b><p>{entry.content.slice(0,180)}</p></button></li>)}</ul>
      </>}
      {tab === "settings" && <>
        <p className="eyebrow">PREFERENCIAS</p><h1>Configuración<span>.</span></h1>
        <p className="muted intro">Tus datos se guardan localmente en este dispositivo.</p>
        <section className="preferences-panel" aria-labelledby="trash-title">
          <h2 id="trash-title">Papelera · 30 días</h2>
          {!deletedTasks.length ? <p className="muted">No hay elementos en la papelera.</p> : deletedTasks.map((item) => <div className="trash-row" key={item.type+item.id}><span><small>{({task:"Tarea",note:"Nota",event:"Evento",habit:"Hábito",goal:"Objetivo",project:"Proyecto"} as const)[item.type]}</small> {item.title}</span><button onClick={() => void restoreDeletedTask(item)}>Restaurar</button></div>)}
        </section>
        <section className="preferences-panel global-search-panel">
          <h2>Buscar en LifeOS</h2>
          <div className="search-box"><Search size={16}/><input value={globalQuery} onChange={(e)=>setGlobalQuery(e.target.value)} placeholder="Tareas, notas, eventos, hábitos..." aria-label="Buscar en LifeOS"/></div>
          {globalQuery.trim() && (globalResults.length ? <ul className="global-results">{globalResults.map((result)=><li key={result.type+result.id}><button onClick={()=>openGlobalResult(result)}><small>{result.detail}</small><b>{result.title}</b></button></li>)}</ul> : <p className="muted">No se encontraron resultados.</p>)}
          <p className="muted search-privacy">El diario queda fuera de la búsqueda global. {securityConfigured ? "Las notas también se excluyen mientras la protección por PIN está activa." : ""}</p>
        </section>
        <section className="preferences-panel security-panel">
          <h2>Protección y PIN</h2>
          {!securityConfigured ? <>
            <p className="muted">Configura un PIN de 8 a 12 dígitos. Se usará para cifrar notas, diario y reflexiones, bloquear la aplicación y volver a pedir acceso a las secciones privadas.</p>
            <form className="writing-form" onSubmit={submitPinSetup}>
              <label>Nuevo PIN<input type="password" inputMode="numeric" autoComplete="new-password" pattern="[0-9]{8,12}" maxLength={12} value={pinInput} onChange={(e)=>setPinInput(e.target.value)} required placeholder="8 a 12 dígitos"/></label>
              <label>Repetir PIN<input type="password" inputMode="numeric" autoComplete="new-password" pattern="[0-9]{8,12}" maxLength={12} value={pinConfirmation} onChange={(e)=>setPinConfirmation(e.target.value)} required placeholder="Repite el PIN"/></label>
              <button className="primary" type="submit" disabled={busy||pinInput.length<8||pinConfirmation.length<8}>Activar protección</button>
              {pinError&&<p className="security-error" role="alert">{pinError}</p>}
            </form>
            <p className="notice">Guarda el código de recuperación que aparece después de activar la protección. También conserva un respaldo cifrado y su contraseña por separado.</p>
            {recoveryCode && <div className="recovery-code"><b>Código de recuperación</b><code>{recoveryCode}</code><small>Guárdalo fuera del dispositivo. No podrás volver a verlo después.</small></div>}
          </> : <>
            <p className="muted">La protección está activa. Los datos privados se cifran en IndexedDB; al entrar a Notas o Diario se volverá a pedir el PIN.</p>
            {recoveryCode && <div className="recovery-code"><b>Guarda tu nuevo código de recuperación</b><code>{recoveryCode}</code><small>Solo se muestra ahora. Guárdalo fuera de este dispositivo.</small></div>}
            <form className="writing-form" onSubmit={submitPinChange}><h3>Cambiar PIN</h3><label>PIN actual<input type="password" inputMode="numeric" pattern="[0-9]{8,12}" maxLength={12} value={currentPin} onChange={(e)=>setCurrentPin(e.target.value)} required /></label><label>Nuevo PIN<input type="password" inputMode="numeric" pattern="[0-9]{8,12}" maxLength={12} value={newPin} onChange={(e)=>setNewPin(e.target.value)} required /></label><label>Repetir nuevo PIN<input type="password" inputMode="numeric" pattern="[0-9]{8,12}" maxLength={12} value={newPinConfirmation} onChange={(e)=>setNewPinConfirmation(e.target.value)} required /></label><button className="secondary" type="submit" disabled={busy||currentPin.length<8||newPin.length<8}>Cambiar PIN</button>{pinError&&<p className="security-error" role="alert">{pinError}</p>}</form>
            <button className="secondary" onClick={lockApp}>Bloquear LifeOS ahora</button>
          </>}
        </section>
        <section className="preferences-panel" aria-labelledby="appearance-title">
          <h2>Espacios personales</h2><div className="personal-links"><button onClick={() => navigateTo("notes")}>Abrir notas</button><button onClick={() => navigateTo("journal")}>Abrir diario</button><button onClick={() => setTab("projects")}>Objetivos y proyectos</button></div>
          <h2 id="appearance-title">Apariencia y accesibilidad</h2>
          <label className="preference-row">Tema
            <select value={preferences.theme} onChange={(event) => setPreferences((current) => ({ ...current, theme: event.target.value as Preferences["theme"] }))}>
              <option value="dark">Oscuro</option><option value="light">Claro</option><option value="green">Verde</option>
            </select>
          </label>
          <label className="preference-row">Tamaño de texto
            <select value={preferences.fontSize} onChange={(event) => setPreferences((current) => ({ ...current, fontSize: event.target.value as Preferences["fontSize"] }))}>
              <option value="normal">Normal</option><option value="large">Grande</option>
            </select>
          </label>
          <label className="preference-switch"><span>Reducir movimiento</span><input type="checkbox" checked={preferences.reduceMotion} onChange={(event) => setPreferences((current) => ({ ...current, reduceMotion: event.target.checked }))} /></label>
        </section>
        <section className="setting"><ArrowDownToLine /><div><b>Crear respaldo</b><p>Guarda una copia cifrada de tus datos. Necesitarás su contraseña para restaurarla.</p></div><button disabled={busy} onClick={() => void exportEncryptedBackup()}>Exportar</button></section>
        <section className="setting"><ArrowDownToLine /><div><b>Restaurar respaldo</b><p>Reemplaza los datos de este dispositivo.</p></div><label className="file-button">Importar<input type="file" accept="application/vnd.lifeos.backup+json,.lifeos,application/json,.json" onChange={importBackup} disabled={busy} /></label></section>
        <p className="notice">Los respaldos nuevos se cifran con AES-GCM y una contraseña que solo tú conoces. Los respaldos JSON antiguos siguen siendo importables, pero no están cifrados. Si activas la protección por PIN, las notas, el diario y las reflexiones de hábitos se cifran en IndexedDB. Las tareas, eventos, proyectos y otros metadatos no se cifran individualmente.</p>
        <p className="version">LifeOS · versión inicial</p>
      </>}
      {showRecoveryDialog && recoveryCode && <div className="pin-modal" role="dialog" aria-modal="true" aria-labelledby="recovery-dialog-title">
        <section className="writing-form">
          <h2 id="recovery-dialog-title">Guarda tu código de recuperación</h2>
          <p className="muted">Este código permite recuperar el acceso si olvidas tu PIN. No se guarda en LifeOS y no podremos volver a mostrarlo después de cerrar esta ventana.</p>
          <div className="recovery-code"><b>Tu código</b><code>{recoveryCode}</code><small>Guárdalo fuera de este dispositivo, en un lugar seguro y separado del PIN.</small></div>
          <button className="primary" type="button" onClick={() => { setShowRecoveryDialog(false); setRecoveryCode(""); }}>Ya guardé mi código</button>
        </section>
      </div>}
      {sectionPinPrompt && <div className="pin-modal"><form className="writing-form" onSubmit={submitSectionUnlock}><h2>Desbloquear {sectionPinPrompt === "notes" ? "Notas" : "Diario"}</h2><label>PIN<input type="password" inputMode="numeric" pattern="[0-9]{8,12}" maxLength={12} value={sectionPinInput} onChange={(e)=>setSectionPinInput(e.target.value)} required placeholder="8 a 12 dígitos"/></label><div className="event-actions"><button className="primary" type="submit" disabled={busy||sectionPinInput.length<8}>Desbloquear sección</button><button type="button" className="cancel-edit" onClick={()=>setSectionPinPrompt(null)}>Cancelar</button></div>{sectionPinError&&<p className="security-error" role="alert">{sectionPinError}</p>}</form></div>}
      {message && <p className="message" role="status" aria-live="polite">{message}</p>}
    </main>
    <nav className="bottom-nav" aria-label="Navegación principal">
      <NavButton active={tab === "home"} label="Inicio" onClick={() => setTab("home")}><House /></NavButton>
      <NavButton active={tab === "tasks"} label="Tareas" onClick={() => setTab("tasks")}><ClipboardList /></NavButton>
      <NavButton active={tab === "calendar"} label="Agenda" onClick={() => setTab("calendar")}><CalendarDays /></NavButton>
      <NavButton active={tab === "habits"} label="Hábitos" onClick={() => setTab("habits")}><Sparkles /></NavButton>
      <NavButton active={["settings","notes","journal","projects"].includes(tab)} label="Más" onClick={() => setTab("settings")}><Settings2 /></NavButton>
    </nav>
  </div>;
}

function NavButton({ active, label, onClick, children }: { active: boolean; label: string; onClick: () => void; children: ReactNode }) {
  return <button className={active ? "nav-button active" : "nav-button"} onClick={onClick} aria-current={active ? "page" : undefined}>{children}<span>{label}</span></button>;
}

function TaskList({ tasks, onToggle, onEdit, onDelete, onFavorite, onArchive }: {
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

function HabitList({ habits, entries, onToggle, onEdit, onDelete, onArchive }: {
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


function WeeklySchedule({ dates, events, onEdit, onDelete }: {
  dates: string[];
  events: { event: CalendarEvent; occurrenceDate: string }[];
  onEdit: (event: CalendarEvent) => void;
  onDelete: (event: CalendarEvent) => void;
}) {
  const weekday = (date: string) => new Intl.DateTimeFormat("es-CL", { weekday: "short" }).format(new Date(date + "T12:00:00"));
  const dayNumber = (date: string) => new Date(date + "T12:00:00").getDate();
  const allDay = events.filter(({ event }) => !event.startTime);
  const timed = events.filter(({ event }) => Boolean(event.startTime));
  return <div className="weekly-schedule-scroll" role="region" aria-label="Agenda semanal por hora" tabIndex={0}>
    <div className="weekly-schedule">
      <div className="weekly-time-corner" />
      {dates.map((date) => <div className="weekly-day-heading" key={date}><small>{weekday(date)}</small><b>{dayNumber(date)}</b></div>)}
      <div className="weekly-all-day-label">Todo el día</div>
      {dates.map((date) => <div className="weekly-all-day" key={"all-"+date}>
        {allDay.filter((item) => item.occurrenceDate === date).map(({event}) => <div className="weekly-event all-day-event" key={event.id}>
          <button onClick={() => onEdit(event)} aria-label={"Editar "+event.title}>{event.title}</button>
          <button className="weekly-event-delete" onClick={() => onDelete(event)} aria-label={"Eliminar "+event.title}>×</button>
        </div>)}
      </div>)}
      {Array.from({length:24},(_,hour) => <div className="weekly-hour-label" key={"hour-"+hour} style={{gridRow:hour+3,gridColumn:1}}>{String(hour).padStart(2,"0")}:00</div>)}
      {dates.map((date,index) => <div className="weekly-day-column" key={"column-"+date} style={{gridColumn:index+2,gridRow:"3 / span 24"}} aria-hidden="true" />)}
      {timed.filter(({event}) => event.startTime).map(({event,occurrenceDate}) => {
        const [hour,minute] = (event.startTime ?? "00:00").split(":").map(Number);
        const endParts = event.endDate === occurrenceDate && event.endTime ? event.endTime.split(":").map(Number) : null;
        const duration = endParts ? Math.max(1, Math.min(24-hour, Math.ceil((endParts[0]*60+endParts[1]-hour*60-minute)/60))) : 1;
        const dateIndex = dates.indexOf(occurrenceDate);
        if (dateIndex < 0) return null;
        return <div className="weekly-event timed-event" key={event.id+"-"+occurrenceDate} style={{gridColumn:dateIndex+2,gridRow:hour+3+" / span "+duration}}>
          <button onClick={() => onEdit(event)} aria-label={"Editar "+event.title+", "+event.startTime}>{event.title}<small>{event.startTime}</small></button>
          <button className="weekly-event-delete" onClick={() => onDelete(event)} aria-label={"Eliminar "+event.title}>×</button>
        </div>;
      })}
    </div>
  </div>;
}

function CalendarEventList({ events, onEdit, onDelete }: {
  events: { event: CalendarEvent; occurrenceDate: string }[];
  onEdit: (event: CalendarEvent) => void;
  onDelete: (event: CalendarEvent) => void;
}) {
  if (!events.length) return <div className="empty"><CalendarDays size={19} /><span>No hay eventos en este periodo. Puedes agregar uno arriba.</span></div>;
  return <ul className="event-list">{events.map(({ event, occurrenceDate }) => <li className="event-card" key={event.id}>
    <div className="event-time">{event.startTime ?? "Todo el día"}</div>
    <div className="event-copy"><b>{event.title}</b><span>{occurrenceDate}{event.location ? " · " + event.location : ""}</span>{event.description && <p>{event.description}</p>}{event.recurrence !== "none" && <small>Se repite: {({ daily: "cada día", weekly: "cada semana", monthly: "cada mes", yearly: "cada año" } as const)[event.recurrence]}</small>}</div>
    <button className="task-action" onClick={() => onEdit(event)} aria-label={"Editar " + event.title}><Pencil size={15} /></button>
    <button className="task-action danger" onClick={() => onDelete(event)} aria-label={"Eliminar " + event.title}><Trash2 size={15} /></button>
  </li>)}</ul>;
}

