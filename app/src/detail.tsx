import { useEffect, useRef } from "react";
import { content, decode } from "../library.mjs";
import type { CaptureEvent, Library } from "../library.mjs";
import { Button, deviceLabel, Preview, useBlob } from "./ui";
import { Icon } from "./icons";
export function Detail({
  lib,
  items,
  index,
  setIndex,
  close,
}: {
  lib: Library;
  items: CaptureEvent[];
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
  const previous = useRef(index);
  useEffect(() => {
    if (previous.current !== index) {
      heading.current?.focus();
      previous.current = index;
    }
  }, [index]);
  return (
    <>
      <div className="detail">
        <div className="items" aria-label="Captures in this memory">
          {items.map((item, n) => (
            <Button
              key={item.id}
              className={index === n ? "selected" : ""}
              onClick={() => setIndex(n)}
            >
              {content(item).slice(0, 64)}
            </Button>
          ))}
        </div>
        <article>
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
        </article>
      </div>
      <div className="row dialog-footer">
        <Button onClick={close} icon="left" className="secondary">
          Back
        </Button>
        {index > 0 && (
          <Button className="secondary" onClick={() => setIndex(index - 1)}>
            Previous
          </Button>
        )}
        {index + 1 < items.length && (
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
