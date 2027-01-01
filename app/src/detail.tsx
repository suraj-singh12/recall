import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { content, decode } from "../library.mjs";
import type { CaptureEvent, Library } from "../library.mjs";
import { Button, deviceLabel, Preview, useBlob } from "./ui";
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
}: {
  lib: Library;
  items: CaptureEvent[];
  overview: boolean;
  index: number;
  setIndex: (index: number) => void;
  close: () => void;
}) {
  const e = items[index]!;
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
    if (showList && list.current) {
      list.current.scrollTop = scroll.current;
      opener.current?.focus({ preventScroll: true });
    } else if (changed) {
      heading.current?.focus();
    }
    previous.current = { index, showList };
  }, [index, showList]);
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
          <a
            className="secondary original-download"
            download={e.name}
            href={uri || undefined}
          >
            <Icon name="file" /> Download original
          </a>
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
