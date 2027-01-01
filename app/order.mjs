// Search spans days, while Today retains its chronological reading order.
export function orderEvents(events, searching) {
  return events.sort((a, b) => searching
    ? Date.parse(b.at) - Date.parse(a.at) || a.id.localeCompare(b.id)
    : Date.parse(a.at) - Date.parse(b.at));
}

export const captureTime = (event, searching) =>
  (searching ? event.day + ' ' : '') + event.time;

export function groupTime(events, searching) {
  const first = searching ? events.at(-1) : events[0];
  const last = searching ? events[0] : events.at(-1);
  return captureTime(first, searching) + (first.time !== last.time ? ' – ' + last.time : '');
}
