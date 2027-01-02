import { Fragment, useImperativeHandle, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import { content, day, group, exactQuery } from "../library.mjs";
import type { CaptureEvent, Library } from "../library.mjs";
import { orderEvents, captureTime, groupTime } from "../order.mjs";
import { Button, useDeviceLabel, Preview } from "./ui";
import { Icon, Brand } from "./icons";
export type MediaFilter = "Voice" | "Photo" | "";
export type View = "today" | "search";
export type Mode = "Glance" | "Timeline";
function formats(items: CaptureEvent[]) {
  const counts = new Map<string, number>();
  for (const e of items) counts.set(e.kind, (counts.get(e.kind) || 0) + 1);
  return [...counts]
    .map(([k, n]) => `${n} ${k.toLowerCase()}${n > 1 ? "s" : ""}`)
    .join(" · ");
}
function MemoryCard({
  lib,
  items,
  index,
  searching,
  open,
}: {
  lib: Library;
  items: CaptureEvent[];
  index: number;
  searching: boolean;
  open: () => void;
}) {
  const deviceLabel = useDeviceLabel();
  const first = items[0]!;
  const photos = items.filter((e) => e.kind === "Photo").slice(0, 2);
  const voice = items.some((e) => e.kind === "Voice");
  const labels = [...new Set(items.map((e) => e.device))].map((id) =>
    deviceLabel(lib, id),
  );
  if (searching) {
    return (
      <button type="button" className="card result" id={"jump" + index}
        onClick={event => {
          event.currentTarget.focus({ preventScroll: true });
          open();
        }}>
        <time><span className="sr">{first.day} </span>{first.time}</time>
        <span className="entry-preview"><Preview event={first} /></span>
        <span className="result-copy">
          <strong>{content(first).slice(0, 120)}</strong>
          <small>{labels[0]} · {first.kind} · {first.source}</small>
          {items.length > 1 && <small>{formats(items)} · {labels.length} {labels.length === 1 ? "device" : "devices"}</small>}
        </span>
        <Icon name="chev" />
      </button>
    );
  }
  return (
    <button type="button" className="card" id={"jump" + index} onClick={open}>
      <div className="card-heading">
        <strong>{content(first).slice(0, 120)}</strong>
        <time>{groupTime(items, false)}</time>
      </div>
      <div className="card-body">
        {(photos.length > 0 || voice) && (
          <div className="previews">
            {photos.map((e) => (
              <Preview key={e.id} event={e} />
            ))}
            {voice && (
              <span className="voice-preview">
                <Icon name="voice" /> Voice
              </span>
            )}
          </div>
        )}
        {!photos.length && !voice && (
          <span className="entry-preview"><Preview event={first} /></span>
        )}
        <small>{formats(items)}</small>
      </div>
      <span className="card-devices">
        <span>{labels.slice(0, 2).join(" · ")}
        {labels.length > 2 ? ` +${labels.length - 2} devices` : ""}</span>
        <Icon name="chev" />
      </span>
    </button>
  );
}
const period = (event: CaptureEvent) =>
  event.time < "12:00" ? "Morning" : event.time < "18:00" ? "Afternoon" : "Evening";

const hourLabel = (hour: number) => String(hour).padStart(2, "0") + ":00";

type JumpToCapture = (event: CaptureEvent) => void;

function HourRail({ events, stream, jumpTo }: {
  jumpTo: RefObject<JumpToCapture | null>;
  events: CaptureEvent[];
  stream: RefObject<HTMLDivElement | null>;
}) {
  const [hour, setHour] = useState(() => Number(events[0]!.time.slice(0, 2)));
  useImperativeHandle(jumpTo, () => event => {
    setHour(Number(event.time.slice(0, 2)));
    move(events.indexOf(event), true);
  });
  function jump(value: number, focus = false) {
    setHour(value);
    const index = events.findIndex(event => event.time >= hourLabel(value));
    move(index, focus);
  }
  function move(index: number, focus: boolean) {
    const list = stream.current;
    if (!list) return;
    const target = list.querySelectorAll(".entry")[index < 0 ? events.length - 1 : index];
    if (!(target instanceof HTMLButtonElement)) return;
    const start = target.previousElementSibling?.tagName === "H3"
      ? target.previousElementSibling : target;
    list.scrollTop += start.getBoundingClientRect().top - list.getBoundingClientRect().top - 4;
    if (focus) target.focus();
  }
  return (
    <section className="hour-rail" aria-label="Timeline scrubber">
      <output htmlFor="scrub-hour">{hourLabel(hour)}</output>
      <div className="hour-track">
        <input
          id="scrub-hour"
          type="range"
          min="0"
          max="23"
          step="1"
          aria-label="Scrub through hours of day"
          aria-valuetext={hourLabel(hour)}
          value={hour}
          onChange={event => jump(event.currentTarget.valueAsNumber)}
          onKeyDown={event => {
            if (event.key === "Enter") {
              event.preventDefault();
              jump(hour, true);
            }
          }}
        />
        <div className="hour-ticks">
          {[0, 6, 12, 18, 23].map(value => (
            <Button
              key={value}
              aria-label={`Jump to ${hourLabel(value)}`}
              onClick={() => jump(value, true)}
            >
              {hourLabel(value)}
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Feed({
  lib,
  searching,
  query,
  media,
  date,
  device,
  mode,
  setDate,
  setDevice,
  setMode,
  clear,
  open,
}: {
  lib: Library;
  searching: boolean;
  query: string;
  media: MediaFilter;
  date: string;
  device: string;
  mode: Mode;
  setDate: (v: string) => void;
  setDevice: (v: string) => void;
  setMode: (v: Mode) => void;
  clear: () => void;
  open: (event: CaptureEvent) => void;
}) {
  const deviceLabel = useDeviceLabel();
  const jumpTo = useRef<JumpToCapture | null>(null);
  const stream = useRef<HTMLDivElement>(null);
  const { events, groups, indices } = useMemo(() => {
    const match = exactQuery(query);
    const events = orderEvents(
      lib.events.filter(
        (e) =>
          (!media || e.kind === media) &&
          (!device || e.device === device) &&
          (searching ? match(e, deviceLabel(lib, e.device)) : e.day === date),
      ),
      searching,
    );
    const mapped = new Map<string, CaptureEvent[]>();
    for (const e of events) {
      const g = group(e);
      const items = mapped.get(g);
      if (items) items.push(e);
      else mapped.set(g, [e]);
    }
    const groups = [...mapped.values()];
    return {
      events,
      groups,
      indices: new Map(groups.map((g, i) => [group(g[0]!), i])),
    };
  }, [lib, device, deviceLabel, searching, query, date, media]);
  const periods = useMemo(() => {
    const result = new Map<string, CaptureEvent[]>();
    if (searching) return [];
    for (const event of events) {
      const label = period(event);
      const items = result.get(label);
      if (items) items.push(event);
      else result.set(label, [event]);
    }
    return [...result];
  }, [events, searching]);
  const scrub = !searching && mode === "Timeline" && events.length > 0;
  const today = day(new Date());
  // A media switch may leave both counts unchanged. Announce scope and
  // counts in one text update without echoing the query or filenames.
  const scope = media === "Voice" ? "Voice recordings. " : media === "Photo" ? "Photos. " : "";
  const summary = scope +
    `${groups.length} ${groups.length === 1 ? "memory" : "memories"} · ` +
    `${events.length} ${events.length === 1 ? "capture" : "captures"}`;
  const countDevices = new Set(events.map((e) => e.device)).size;
  const devices = [...new Set(lib.events.map((e) => e.device))];
  const displayDate = new Date(date + "T12:00").toLocaleDateString("en-GB", {
    weekday: "long",
    month: "long",
    day: "numeric",
    ...(date.slice(0, 4) !== today.slice(0, 4) ? { year: "numeric" } : {}),
  });
  function shift(step: number) {
    const d = new Date(date + "T12:00");
    d.setDate(d.getDate() + step);
    if (day(d) <= today) setDate(day(d));
  }
  const emptyMessage = !searching
    ? "No captures on this day."
    : !lib.events.length
      ? "No captures in this library yet."
      : device
        ? "No matches on this device. Try all devices or a different keyword."
        : "No matches. Try a different keyword or date.";
  return (
    <div id="feed">
      <div className="row feed-heading">
        <div className="feed-title">
          <small>{searching ? "Your local library" : displayDate}</small>
          <h1>{searching ? "Search" : date === today ? "Today" : date}</h1>
          <span role="status" aria-atomic="true">{summary}</span>
          {events.length > 0 && (
            <span className="device-count">
              {" "}
              · {countDevices} {countDevices === 1 ? "device" : "devices"}
            </span>
          )}
        </div>
        {searching ? (
          <Button className="secondary" onClick={clear}>
            Clear
          </Button>
        ) : (
          <div className="controls date-controls">
            <Button
              icon="left"
              disabled={date <= "0001-01-01"}
              onClick={() => shift(-1)}
            >
              <span className="sr">Previous day</span>
            </Button>
            <input
              aria-label="Pick date"
              type="date"
              value={date}
              min="0001-01-01"
              max={today}
              onChange={(e) => {
                if (e.currentTarget.validity.valid && e.currentTarget.value)
                  setDate(e.currentTarget.value);
              }}
            />
            <Button
              icon="right"
              disabled={date >= today}
              onClick={() => shift(1)}
            >
              <span className="sr">Next day</span>
            </Button>
          </div>
        )}
      </div>
      {periods.length > 0 && (
        <section className="summary" aria-label="Day summary">
          {periods.map(([label, items]) => (
            <Button
              key={label}
              aria-label={`Jump to ${label} captures, ${groupTime(items, false)}, ${formats(items)}`}
              onClick={() => {
                const first = items[0]!;
                if (scrub) return jumpTo.current?.(first);
                const position = indices.get(group(first));
                document.getElementById("jump" + position)?.focus();
              }}
            >
              <time>{groupTime(items, false)}</time>
              {formats(items)}
            </Button>
          ))}
        </section>
      )}
      <div className="row feed-controls">
        <select
          id="device"
          aria-label="Device"
          value={device}
          onChange={(e) => setDevice(e.target.value)}
        >
          <option value="">All devices</option>
          {devices.map((d) => (
            <option key={d} value={d}>
              {deviceLabel(lib, d)}
            </option>
          ))}
        </select>
        <div className="controls view-controls" role="group" aria-label="View">
          {(["Glance", "Timeline"] as const).map((m) => (
            <Button
              key={m}
              icon={m === "Glance" ? "grid" : "list"}
              className={mode === m ? "selected" : ""}
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
            >
              {m}
            </Button>
          ))}
        </div>
      </div>
      {!events.length && <p className="empty">{emptyMessage}</p>}
      <div className={scrub ? "day-stream" : undefined} key={scrub ? date + device : mode}>
        {scrub && <HourRail events={events} stream={stream} jumpTo={jumpTo} />}
        <div ref={stream} className={"cards " + mode + (searching ? " results" : "")}>
          {mode === "Glance"
            ? groups.map((g, i) => (
                <Fragment key={group(g[0]!)}>
                  {searching && g[0]!.day !== groups[i - 1]?.[0]?.day && (
                    <h3 className="result-day">{g[0]!.day}</h3>
                  )}
                  <MemoryCard
                    lib={lib}
                    items={g}
                    index={i}
                    searching={searching}
                    open={() => open(g[0]!)}
                  />
                </Fragment>
              ))
            : events.map((e, index) => {
                const heading = index === 0 || period(events[index - 1]!) !== period(e);
                return (
                  <Fragment key={e.id}>
                    {scrub && heading && <h3 className="time-period">{period(e)}</h3>}
                    <button
                      type="button"
                      className="entry"
                      id={"jump" + index}
                      onClick={(event) => {
                        // A pointer click may leave focus on the previous control.
                        event.currentTarget.focus({ preventScroll: true });
                        open(e);
                      }}
                    >
                      <time>{captureTime(e, searching)}</time>
                      <div className="entry-preview">
                        <Preview event={e} />
                      </div>
                      <div className="entry-copy">
                        <span>{content(e).slice(0, 100)}</span>
                        <small>{e.kind + " · " + deviceLabel(lib, e.device)}</small>
                      </div>
                      <Icon name="chev" />
                    </button>
                  </Fragment>
                );
              })}
        </div>
      </div>
    </div>
  );
}
export function Navigation({
  searching,
  clear,
  search,
  settings,
}: {
  searching: boolean;
  clear: () => void;
  search: () => void;
  settings: () => void;
}) {
  return (
    <aside aria-label="Recall navigation">
      <Brand />
      <Button
        data-action="today"
        aria-current={!searching ? "page" : undefined}
        icon="today"
        onClick={clear}
      >
        Today
      </Button>
      <Button
        data-action="search"
        aria-current={searching ? "page" : undefined}
        icon="search"
        onClick={search}
      >
        Search
      </Button>
      <div className="spacer" />
      <Button icon="settings" onClick={settings}>
        Settings
      </Button>
      <small>Local library</small>
    </aside>
  );
}
export function Toolbar({
  input,
  query,
  media,
  filter,
  change,
  capture,
}: {
  input: RefObject<HTMLInputElement | null>;
  query: string;
  media: MediaFilter;
  filter: (v: MediaFilter) => void;
  change: (v: string) => void;
  capture: () => void;
}) {
  return (
    <header>
      <div role="search" className="search">
        <Icon name="search" />
        <input
          ref={input}
          type="search"
          aria-label="Find anything"
          placeholder="Find anything…"
          value={query}
          onChange={(e) => change(e.target.value)}
        />
        {(["Voice", "Photo"] as const).map((kind) => {
          const label = kind === "Voice" ? "Find voice recordings" : "Find photos";
          return (
            <Button
              key={kind}
              icon={kind === "Voice" ? "voice" : "photo"}
              aria-pressed={media === kind}
              title={label}
              onClick={() => filter(media === kind ? "" : kind)}
            >
              <span className="sr">{label}</span>
            </Button>
          );
        })}
      </div>
      <Button icon="plus" className="primary capture-button" onClick={capture}>
        <span className="capture-label">Capture</span>
      </Button>
    </header>
  );
}
