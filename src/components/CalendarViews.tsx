import { CalendarDays, Pencil, Trash2 } from "lucide-react";
import type { CalendarEvent } from "../domain/schemas";

export function WeeklySchedule({ dates, events, onEdit, onDelete }: {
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

export function CalendarEventList({ events, onEdit, onDelete }: {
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
