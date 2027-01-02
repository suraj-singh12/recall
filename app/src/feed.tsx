import { useMemo } from "react";
import type { RefObject } from "react";
import { content, day, group, matches } from "../library.mjs";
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
  return (
    <button type="button" className="card" id={"jump" + index} onClick={open}>
      <div className="card-heading">
        <strong>{content(first).slice(0, 120)}</strong>
        <time>{searching ? captureTime(first, true) : groupTime(items, false)}</time>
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
  const { events, groups, indices } = useMemo(() => {
    const events = orderEvents(
      lib.events.filter(
        (e) =>
          (!media || e.kind === media) &&
          (!device || e.device === device) &&
          (searching ? matches(e, query) : e.day === date),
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
  }, [lib, device, searching, query, date, media]);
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
      {groups.length > 0 && (
        <section className="summary" aria-label="Time rail">
          {groups.map((g, i) => (
            <button
              key={group(g[0]!)}
              type="button"
              aria-label={`Jump to ${groupTime(g, searching)} ${content(g[0]!).slice(0, 32)}, ${formats(g)}`}
              onClick={() => document.getElementById("jump" + i)?.focus()}
            >
              <time>{groupTime(g, searching)}</time>
              {formats(g)}
            </button>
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
      <div className={"cards " + mode}>
        {mode === "Glance"
          ? groups.map((g, i) => (
              <MemoryCard
                key={group(g[0]!)}
                lib={lib}
                items={g}
                index={i}
                searching={searching}
                open={() => open(g[0]!)}
              />
            ))
          : events.map((e) => {
              const index = indices.get(group(e))!;
              return (
                <button
                  key={e.id}
                  type="button"
                  className="entry"
                  id={groups[index]?.[0] === e ? "jump" + index : undefined}
                  onClick={() => open(e)}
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
              );
            })}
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
