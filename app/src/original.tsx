import { useState } from "react";
import { content, decode } from "../library.mjs";
import type { CaptureEvent } from "../library.mjs";
import { Button, useBlob } from "./ui";

function Unavailable() {
  return <p role="status">Preview unavailable. Download the original to open it in another app.</p>;
}

function LocalMedia({ event, kind }: {
  event: CaptureEvent;
  kind: "audio" | "video" | "image";
}) {
  const uri = useBlob(event, event.mime);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(false);
  if (failed) return <Unavailable />;
  if (!uri) return <p role="status">Opening original…</p>;
  const props = {
    src: uri,
    onError: () => setFailed(true),
    "aria-label": event.name,
  };
  if (kind === "video")
    return <video {...props} controls playsInline preload="metadata" controlsList="nodownload" />;
  if (kind === "audio")
    return <audio {...props} controls preload="metadata" controlsList="nodownload" />;
  return (
    <figure className="photo-view">
      <div className={zoom ? "actual-size" : ""} tabIndex={zoom ? 0 : undefined}>
        <img {...props} alt={event.name} />
      </div>
      <Button className="secondary" onClick={() => setZoom(!zoom)}>
        {zoom ? "Fit image" : "Actual size"}
      </Button>
    </figure>
  );
}

function TextFile({ event }: { event: CaptureEvent }) {
  const bytes = decode(event.data);
  const end = 64 * 1024;
  const clipped = bytes.length > end;
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true })
      .decode(bytes.subarray(0, end), { stream: clipped });
  } catch {
    return <Unavailable />;
  }
  if (text.includes("\0")) return <Unavailable />;
  return (
    <>
      <pre className="file-text" tabIndex={0}>{text}</pre>
      {clipped && <p>Showing the first 64 KiB. Download the original for the full text.</p>}
    </>
  );
}

export function Original({ event }: { event: CaptureEvent }) {
  if (event.kind === "Note") return null;
  if (event.kind === "Link") {
    const href = content(event);
    if (!/^https?:\/\/\S+$/i.test(href) || !URL.canParse(href)) return <Unavailable />;
    return <a target="_blank" rel="noopener noreferrer" href={href}>Open link</a>;
  }
  // Never navigate to an attachment or interpret documents as active web content.
  const type = event.mime.split(";")[0]!.trim().toLowerCase();
  if (/^image\/(png|jpeg|gif|webp|avif)$/.test(type))
    return <LocalMedia event={event} kind="image" />;
  if (/^audio\/(webm|wav|x-wav|ogg|mpeg|mp4|flac|aac)$/.test(type))
    return <LocalMedia event={event} kind="audio" />;
  if (/^video\/(webm|mp4|ogg|quicktime)$/.test(type))
    return <LocalMedia event={event} kind="video" />;
  if (/^(text\/(plain|csv|markdown)|application\/json)$/.test(type))
    return <TextFile event={event} />;
  return <Unavailable />;
}
