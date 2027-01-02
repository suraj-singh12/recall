import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { content, day, decode, group } from "../library.mjs";
import type { CaptureEvent, Library } from "../library.mjs";
import { Button, useDeviceLabel, Preview, useBlob } from "./ui";
import { Icon } from "./icons";
const compact = matchMedia("(max-width: 740px)");
function subscribe(callback: () => void) {
  compact.addEventListener("change", callback);
  return () => compact.removeEventListener("change", callback);
}
export function Detail({
  lib,
  items,
  overview,
  index,
  setIndex,
  close,
  busy,
  remove,
  download,
  appendTo,
}: {
  lib: Library;
  items: CaptureEvent[];
  overview: boolean;
  index: number;
  setIndex: (index: number) => void;
  busy: boolean;
  download: (event: CaptureEvent) => void;
  appendTo: (root: string) => void;
  remove: (root: string) => void;
  close: () => void;
}) {
  const deviceLabel = useDeviceLabel();
  const e = items[index]!;
  const [confirming, setConfirming] = useState(false);
  const returning = useRef(false);
  const uri = useBlob(
    e,
    e.kind === "Voice" ? e.mime : "application/octet-stream",
  );
  const heading = useRef<HTMLElement>(null);
  const narrow = useSyncExternalStore(subscribe, () => compact.matches);
  const [listing, setListing] = useState(overview);
  const list = useRef<HTMLDivElement>(null);
  const scroll = useRef(0);
  const opener = useRef<HTMLButtonElement | null>(null);
  const showList = narrow && listing;
  const previous = useRef({ index, showList });
  useLayoutEffect(() => {
    const changed = previous.current.index !== index || previous.current.showList !== showList;
    if (!confirming && returning.current) {
      returning.current = false;
      document.querySelector<HTMLButtonElement>("#modal .danger")?.focus();
    } else if (showList && list.current) {
      list.current.scrollTop = scroll.current;
      opener.current?.focus({ preventScroll: true });
    } else if (changed) {
      heading.current?.focus();
    }
    previous.current = { index, showList };
  }, [index, showList, confirming]);
  if (confirming) {
    const root = group(e);
    const count = lib.events.filter((item) => group(item) === root).length;
    return (
      <section aria-labelledby="delete-title">
        <h3 id="delete-title">Delete this entire memory?</h3>
        <p>{e.day} · {content(e).slice(0, 64)}</p>
        <p>
          Permanently remove {count === 1 ? "1 capture" : `all ${count} captures`}
          {" "}and attached files from this local library, including anything
          hidden by filters. You can’t undo this. Other devices and previously
          exported backups keep their copies.
        </p>
        <div className="row dialog-footer">
          <Button autoFocus disabled={busy} className="secondary"
            onClick={() => { returning.current = true; setConfirming(false); }}>Cancel</Button>
          <Button disabled={busy} className="secondary danger"
            onClick={() => remove(root)}>Delete permanently</Button>
        </div>
      </section>
    );
  }
  return (
    <>
      <div className="detail">
        <div ref={list} hidden={narrow && !showList} className="items" role="group" aria-label="Captures in this memory">
          <h3>Captures ({items.length})</h3>
          {items.map((item, n) => (
            <Button
              key={item.id}
              className={!showList && index === n ? "selected" : ""}
              aria-current={!showList && index === n ? "true" : undefined}
              onClick={(event) => {
                scroll.current = list.current?.scrollTop ?? 0;
                opener.current = event.currentTarget;
                setListing(false);
                setIndex(n);
              }}
            >
              <span className="entry-preview"><Preview event={item} /></span>
              <span className="entry-copy">
                <span>{content(item).slice(0, 64)}</span>
                <small>{item.time} · {item.kind} · {deviceLabel(lib, item.device)}</small>
              </span>
            </Button>
          ))}
        </div>
        {!showList && <article key={e.id}>
          <small ref={heading} tabIndex={-1} className="detail-kind">
            {e.kind} · {index + 1} of {items.length}
          </small>
          <p>{content(e)}</p>
          {e.kind === "Photo" ? (
            <Preview event={e} />
          ) : e.kind === "Voice" ? (
            <audio controls src={uri || undefined} />
          ) : e.kind === "Link" && /^https?:\/\//i.test(content(e)) ? (
            <a target="_blank" rel="noreferrer" href={content(e)}>
              Open link
            </a>
          ) : null}
          <p className="detail-meta">
            {e.day +
              " · " +
              e.time +
              " · " +
              e.source +
              " · " +
              deviceLabel(lib, e.device)}
          </p>
          <details>
            <summary>Original details</summary>
            {e.at +
              " · " +
              e.mime +
              " · " +
              decode(e.data).length +
              " bytes · SHA-256 " +
              e.hash}
          </details>
          <Button
            className="secondary original-download"
            disabled={busy}
            onClick={() => download(e)}
          >
            <Icon name="file" /> Download original
          </Button>
          {e.day === day(new Date()) && (
            <Button className="secondary" icon="plus" onClick={() => appendTo(group(e))}>
              Add to memory
            </Button>
          )}
          <Button className="secondary danger" onClick={() => setConfirming(true)}>
            Delete memory
          </Button>
        </article>}
      </div>
      <div className="row dialog-footer">
        {narrow && !showList && overview ? (
          <Button onClick={() => setListing(true)} icon="left" className="secondary">
            Memory
          </Button>
        ) : (
          <Button onClick={close} icon="left" className="secondary">
            Back
          </Button>
        )}
        {!showList && index > 0 && (
          <Button className="secondary" onClick={() => setIndex(index - 1)}>
            Previous
          </Button>
        )}
        {!showList && index + 1 < items.length && (
          <Button
            className="secondary"
            icon="right"
            onClick={() => setIndex(index + 1)}
          >
            Next
          </Button>
        )}
      </div>
    </>
  );
}
