import { addDays, format, isSameDay, startOfWeek } from "date-fns";
import { ptBR } from "date-fns/locale";

export function WeekStrip({
  selected,
  onSelect,
}: {
  selected: Date;
  onSelect: (day: Date) => void;
}) {
  const start = startOfWeek(selected, { weekStartsOn: 1, locale: ptBR });
  const days = Array.from({ length: 7 }, (_, index) => addDays(start, index));

  return (
    <div className="week">
      {days.map((day) => {
        const active = isSameDay(day, selected);
        return (
          <button
            key={day.toISOString()}
            className={`day-btn ${active ? "active" : ""}`}
            onClick={() => onSelect(day)}
            type="button"
          >
            {format(day, "EEE", { locale: ptBR }).replace(".", "")}
            <b>{format(day, "d")}</b>
          </button>
        );
      })}
    </div>
  );
}
