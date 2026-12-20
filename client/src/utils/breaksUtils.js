import { mergeHolidaysByDate, getWeekdayName } from './dateUtils';

function formatIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildYearCalendar(year, holidays, leaveDays) {
  const uniqueHolidays = mergeHolidaysByDate(holidays);
  const holidayMap = new Map(uniqueHolidays.map((h) => [h.date, h.entries]));
  const leaveMap = new Map(leaveDays.map((l) => [l.date, l]));

  const days = [];
  const cursor = new Date(year, 0, 1);

  while (cursor.getFullYear() === year) {
    const dateStr = formatIsoDate(cursor);
    const dayOfWeek = cursor.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const holidayEntries = holidayMap.get(dateStr) || [];
    const leaveEntry = leaveMap.get(dateStr) || null;
    const isHoliday = holidayEntries.length > 0;
    const isLeave = Boolean(leaveEntry);

    let type = 'workday';
    if (isHoliday) {
      type = 'holiday';
    } else if (isLeave) {
      type = 'leave';
    } else if (isWeekend) {
      type = 'weekend';
    }

    days.push({
      date: dateStr,
      dayOfMonth: cursor.getDate(),
      weekday: getWeekdayName(dateStr),
      isWeekend,
      isHoliday,
      isLeave,
      isOff: isWeekend || isHoliday || isLeave,
      type,
      holidayNames: holidayEntries.map((e) => e.name),
      leaveNote: leaveEntry?.note || '',
    });

    cursor.setDate(cursor.getDate() + 1);
  }

  return days;
}

export function calculateLongBreaks(year, holidays, leaveDays) {
  const calendar = buildYearCalendar(year, holidays, leaveDays);
  const breaks = [];
  let currentStreak = [];

  const flushStreak = () => {
    if (currentStreak.length >= 3) {
      const holidayCount = currentStreak.filter((d) => d.isHoliday).length;
      const leaveCount = currentStreak.filter((d) => d.isLeave).length;
      const weekendCount = currentStreak.filter((d) => d.isWeekend && !d.isHoliday && !d.isLeave).length;

      breaks.push({
        id: `${currentStreak[0].date}_${currentStreak[currentStreak.length - 1].date}`,
        startDate: currentStreak[0].date,
        endDate: currentStreak[currentStreak.length - 1].date,
        totalDays: currentStreak.length,
        holidayCount,
        leaveCount,
        weekendCount,
        days: currentStreak,
      });
    }
    currentStreak = [];
  };

  calendar.forEach((day) => {
    if (day.isOff) {
      currentStreak.push(day);
    } else {
      flushStreak();
    }
  });
  flushStreak();

  return breaks;
}

export function findBridgeOpportunities(year, holidays, leaveDays) {
  const calendar = buildYearCalendar(year, holidays, leaveDays);
  const opportunities = [];

  for (let i = 1; i < calendar.length - 1; i += 1) {
    const current = calendar[i];
    if (current.isOff) continue;

    if (calendar[i - 1].isOff && calendar[i + 1].isOff) {
      let left = i - 1;
      while (left > 0 && calendar[left - 1].isOff) {
        left -= 1;
      }

      let right = i + 1;
      while (right < calendar.length - 1 && calendar[right + 1].isOff) {
        right += 1;
      }

      const totalDays = right - left + 1;
      if (totalDays >= 4) {
        opportunities.push({
          bridgeDate: current.date,
          bridgeWeekday: current.weekday,
          startDate: calendar[left].date,
          endDate: calendar[right].date,
          totalDays,
        });
      }
    }
  }

  return opportunities;
}