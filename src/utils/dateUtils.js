const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function parseIsoDate(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function getWeekdayName(dateStr) {
  const date = parseIsoDate(dateStr);
  return WEEKDAY_NAMES[date.getDay()];
}

export function isWeekendDate(dateStr) {
  const day = parseIsoDate(dateStr).getDay();
  return day === 0 || day === 6;
}

export function getDayOfMonth(dateStr) {
  return parseIsoDate(dateStr).getDate();
}

export function formatReadableDate(dateStr) {
  const date = parseIsoDate(dateStr);
  const weekday = WEEKDAY_NAMES[date.getDay()].slice(0, 3);
  const month = MONTH_NAMES[date.getMonth()].slice(0, 3);
  return `${weekday}, ${date.getDate()} ${month} ${date.getFullYear()}`;
}

export function mergeHolidaysByDate(holidays) {
  const byDate = new Map();

  holidays.forEach((holiday) => {
    if (!byDate.has(holiday.date)) {
      byDate.set(holiday.date, {
        date: holiday.date,
        dayOfMonth: getDayOfMonth(holiday.date),
        weekday: getWeekdayName(holiday.date),
        isWeekend: isWeekendDate(holiday.date),
        entries: [],
      });
    }

    const dayGroup = byDate.get(holiday.date);
    const alreadyExists = dayGroup.entries.some(
      (entry) => entry.name === holiday.name
    );

    if (!alreadyExists) {
      dayGroup.entries.push({
        name: holiday.name,
        localName: holiday.localName,
      });
    }
  });

  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}

export function groupHolidaysByMonth(holidays) {
  const uniqueDays = mergeHolidaysByDate(holidays);
  const grouped = new Map();

  uniqueDays.forEach((day) => {
    const monthIndex = parseIsoDate(day.date).getMonth();

    if (!grouped.has(monthIndex)) {
      grouped.set(monthIndex, {
        monthIndex,
        monthName: MONTH_NAMES[monthIndex],
        days: [],
      });
    }

    grouped.get(monthIndex).days.push(day);
  });

  return Array.from(grouped.values()).sort((a, b) => a.monthIndex - b.monthIndex);
}