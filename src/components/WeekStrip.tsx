import { addCalendarDays, brazilNoon, brazilWeekday, calendarDayKey } from "../lib/dates";

const WEEKDAY_SHORT = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

export function WeekStrip({
  selected,
  onSelect,
}: {
  selected: Date;
  onSelect: (day: Date) => void;
}) {
  const selectedKey = calendarDayKey(selected);
  const weekday = brazilWeekday(selected);
  const mondayOffset = weekday === 0 ? -6 : 1 - weekday;
  const startKey = addCalendarDays(selectedKey, mondayOffset);
  const days = Array.from({ length: 7 }, (_, index) => addCalendarDays(startKey, index));

  return (
    <div className="week">
      {days.map((key) => {
        const date = brazilNoon(key);
        const active = key === selectedKey;
        return (
          <button
            key={key}
            className={`day-btn ${active ? "active" : ""}`}
            onClick={() => onSelect(date)}
            type="button"
          >
            {WEEKDAY_SHORT[brazilWeekday(date)]}
            <b>{Number(key.slice(8))}</b>
          </button>
        );
      })}
    </div>
  );
}
