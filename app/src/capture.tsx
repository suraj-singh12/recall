import { InputError } from "./feedback";
import { useContext, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import type { FormEvent, Ref } from "react";
import { capture, content, day, limit } from "../library.mjs";
import type {
  CaptureEvent,
  Kind,
  Library,
} from "../library.mjs";
import { BrowserContext, Button } from "./ui";
export type Run = (work: () => Promise<void> | void) => void;
export type NativeDropHash = (input: HTMLInputElement, index: number) => string | undefined;
type Attachment = { file: File; source: string; dropHash?: string };

function recordingFile(chunks: Blob[], mime: string) {
  const type = mime.trim() || chunks.find(chunk => chunk.type)?.type || "application/octet-stream";
  const extensions = new Map([
    ["audio/webm", "webm"], ["audio/mp4", "m4a"], ["audio/x-m4a", "m4a"],
    ["audio/aac", "aac"], ["audio/ogg", "ogg"], ["audio/mpeg", "mp3"],
    ["audio/wav", "wav"], ["audio/x-wav", "wav"], ["audio/flac", "flac"],
  ]);
  const extension = extensions.get(type.split(";")[0]!.trim().toLowerCase()) ?? "bin";
  return new File(chunks, "voice." + extension, { type });
}

// Keep only authored input and receipt identifiers, never an old destination or library.
export type Draft = {
  account: string;
  pending: Pick<CaptureEvent, "id" | "hash">[];
  review?: { label: string; matched: boolean }[];
  text: string;
  attachments: Attachment[];
  voice: File | null;
};
// Compare only the authenticated same-account snapshot. The draft slots follow
// the batch order in save(): nonblank text, selected files, then recording.
export function reconcileDraft(draft: Draft, library: Library): Draft | null {
  if (!draft.pending.length) return draft;
  const saved = new Map(library.events.map(event => [event.id, event.hash]));
  const review: NonNullable<Draft["review"]> = [];
  let index = 0;
  function keep(label: string) {
    const receipt = draft.pending[index++]!;
    const hash = saved.get(receipt.id);
    if (hash === undefined) return true;
    const matched = hash === receipt.hash;
    review.push({ label, matched });
    return !matched;
  }
  const text = draft.text.trim() && !keep(draft.text.slice(0, 80)) ? "" : draft.text;
  const attachments = draft.attachments.filter(({ file }) => keep(file.name));
  const voice = draft.voice && keep(draft.voice.name) ? draft.voice : null;
  if (!text.trim() && !attachments.length && !voice) return null;
  return {
    account: draft.account, text, attachments, voice, pending: [],
    review: review.length ? review : draft.review,
  };
}

export function Capture({
  nativeDropHash,
  pause,
  resumed,
  lib,
  busy,
  run,
  commit,
  destination,
  dropped,
  droppedText,
}: {
  nativeDropHash?: NativeDropHash;
  pause: Ref<() => Draft | null>;
  resumed: Draft | undefined;
  lib: Library;
  busy: boolean;
  run: Run;
  commit: (events: CaptureEvent[]) => Promise<void>;
  destination: string;
  dropped: File[];
  droppedText: string;
}) {
  const browser = useContext(BrowserContext);
  const review = resumed?.review;
  const [reviewed, setReviewed] = useState(!review?.length);
  const [text, setText] = useState(resumed?.text ?? droppedText),
    [target, setTarget] = useState<string | null>(resumed ? null : destination),
    [filter, setFilter] = useState(""),
    [choiceDay, setChoiceDay] = useState(() => day(new Date())),
    [attachments, setAttachments] = useState<Attachment[]>(() =>
      resumed?.attachments ?? dropped.map((file) => ({ file, source: "File drop" })),
    ),
    [voice, setVoice] = useState<File | null>(resumed?.voice ?? null),
    [recording, setRecording] = useState(false),
    [frozen, setFrozen] = useState(false);
  const input = useRef<HTMLInputElement>(null),
    draft = useRef<HTMLTextAreaElement>(null),
    attempt = useRef<CaptureEvent[] | null>(null),
    recorder = useRef<MediaRecorder | null>(null),
    alive = useRef(true);
  function selectedFiles(): Attachment[] {
    const picker = input.current;
    if (!picker?.files) return [];
    // Capture the adapter's positional digest before the input is unmounted.
    // File wrappers may change across a native FileList assignment.
    return Array.from(picker.files, (file, index) => ({
      file, source: "Upload", dropHash: nativeDropHash?.(picker, index),
    }));
  }
  useImperativeHandle(pause, () => () => {
    const files = selectedFiles();
    if (!text && !files.length && !attachments.length && !voice) return null;
    const pending = attempt.current?.map(({ id, hash }) => ({ id, hash })) ?? [];
    return { account: lib.account, text, attachments: [...files, ...attachments], voice, pending, review };
  });
  useEffect(() => {
    alive.current = true;
    if (!review?.length) draft.current?.focus();
    draft.current?.form?.querySelector("input[name=target]:checked")
      ?.scrollIntoView({ block: "nearest" });
    return () => {
      alive.current = false;
      const active = recorder.current;
      recorder.current = null;
      if (active) {
        if (active.state !== "inactive") active.stop();
        active.stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);
  const choices = useMemo(() => lib.events
    .filter(e => e.day === choiceDay && e.target === null)
    .map(e => ({ id: e.id, label: e.time + " · " + content(e).slice(0, 50) })),
    [lib, choiceDay],
  );
  const visible = choices.filter(choice =>
    choice.label.normalize().toLowerCase().includes(filter.trim().normalize().toLowerCase()),
  );
  async function record() {
    const existing = recorder.current;
    if (existing) {
      if (existing.state !== "inactive") existing.stop();
      existing.stream.getTracks().forEach((t) => t.stop());
      return;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      throw new InputError(
        "Microphone unavailable. Check permission or attach a recording.",
      );
    }
    if (!alive.current) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    try {
      const active = new MediaRecorder(stream);
      recorder.current = active;
      const chunks: Blob[] = [];
      active.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      active.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (recorder.current !== active || !alive.current) return;
        recorder.current = null;
        setRecording(false);
        if (chunks.length) setVoice(recordingFile(chunks, active.mimeType));
      };
      active.start();
      setRecording(true);
    } catch (error) {
      stream.getTracks().forEach((t) => t.stop());
      recorder.current = null;
      throw error;
    }
  }
  async function save() {
    if (!reviewed) throw new InputError("Review the previous save first.");
    if (recorder.current) throw new InputError("Stop recording first.");
    if (!attempt.current) {
      const files = [
        ...selectedFiles(),
        ...attachments,
      ];
      if (!text.trim() && !files.length && !voice)
        throw new InputError("Add a capture first.");
      const textBytes = new TextEncoder().encode(text);
      if (textBytes.length > 8388608)
        throw new InputError("Choose text up to 8 MiB.");
      if (
        files.reduce((n, { file }) => n + file.size, voice?.size ?? 0) + textBytes.length >
          limit ||
        files.some(({ file }) => !file.size || file.size > 8388608) ||
        (voice?.size ?? 0) > 8388608
      )
        throw new InputError("Choose nonempty files up to 8 MiB each.");
      const now = new Date(),
        captureDay = day(now);
      if (target === null)
        throw new InputError("Choose a destination to save your draft.");
      let destination = target || null;
      if (
        destination &&
        !lib.events.some(
          (e) =>
            e.id === destination && e.target === null && e.day === captureDay,
        )
      ) {
        setFilter("");
        setChoiceDay(captureDay);
        setTarget(null);
        throw new InputError(
          "That memory is from a previous day. Choose a destination to save your draft.",
        );
      }
      const batch: CaptureEvent[] = [];
      async function add(
        bytes: Uint8Array,
        name: string,
        mime: string,
        source: string,
        kind: Kind,
        dropHash?: string,
      ) {
        const e = await capture(
          lib,
          destination,
          bytes,
          name,
          mime,
          source,
          kind,
          now,
        );
        if (dropHash === e.hash) e.source = "Drop";
        batch.push(e);
        destination ??= e.id;
      }
      if (text.trim())
        await add(
          textBytes,
          "capture.txt",
          "text/plain",
          text === droppedText ? "Text drop" : browser ? "Browser input" : "Desktop input",
          /^https?:\/\/\S+$/i.test(text) ? "Link" : "Note",
        );
      for (const { file, source, dropHash } of files)
        await add(
          new Uint8Array(await file.arrayBuffer()),
          file.name,
          file.type || "application/octet-stream",
          source,
          /^image\/(png|jpeg|webp|gif)$/.test(file.type) ? "Photo" : "File",
          dropHash,
        );
      if (voice)
        await add(
          new Uint8Array(await voice.arrayBuffer()),
          voice.name,
          voice.type,
          "Microphone",
          "Voice",
        );
      attempt.current = batch;
    }
    try {
      await commit(attempt.current);
    } catch (error) {
      // Only a definite pre-write refusal permits an edited batch with new IDs.
      if (error && typeof error === "object" && "code" in error &&
          (error.code === "capacity" || error.code === "invalid"))
        attempt.current = null;
      else setFrozen(true);
      throw error;
    }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    run(save);
  }
  return (
    <form
      id="save"
      onSubmit={submit}
      onDragOver={browser ? (e) => {
        if (e.dataTransfer.types.includes("Files")) e.preventDefault();
      } : undefined}
      onDrop={browser ? (e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        if (frozen || busy) return;
        const files = Array.from(e.dataTransfer.files, (file) => ({ file, source: "File drop" }));
        setAttachments((previous) => [...previous, ...files]);
      } : undefined}
      onPaste={(e) => {
        if (e.clipboardData.files.length && !frozen && !busy) {
          e.preventDefault();
          const files = Array.from(e.clipboardData.files, (file) => ({ file, source: "Paste" }));
          setAttachments((previous) => [...previous, ...files]);
        }
      }}
    >
      {review?.length ? (
        <section aria-labelledby="receipt-title">
          <h3 id="receipt-title">Review the previous save</h3>
          <ul>
            {review.map((item, index) => (
              <li key={index}>
                <strong>{item.matched ? "Already saved and excluded" : "Different content saved under this ID"}</strong>
                {" · "}{item.label}
              </li>
            ))}
          </ul>
          <p>Only the remaining draft is editable. Choose a destination to save it as new captures.</p>
          <label className="receipt-check">
            <input type="checkbox" data-autofocus="true" checked={reviewed}
              disabled={busy || frozen} onChange={event => setReviewed(event.target.checked)} />
            I reviewed the remaining draft
          </label>
        </section>
      ) : resumed && <p role="status">
        Draft recovered. Check for a previous save and choose a destination again.
      </p>}
      <fieldset className="destinations">
        <legend>Save to</legend>
        <label>
          <input
            type="radio"
            name="target"
            value=""
            checked={target === ""}
            onChange={() => setTarget("")}
            disabled={frozen || busy}
          />{" "}
          New memory
        </label>
        {choices.length > 8 ? (
          <input
            type="search"
            aria-label="Find today’s memory"
            placeholder="Find today’s memory…"
            value={filter}
            disabled={frozen || busy}
            onKeyDown={event => {
              if (event.key === "Enter") event.preventDefault();
            }}
            onChange={event => {
              setFilter(event.target.value);
              if (target) setTarget(null);
            }}
          />
        ) : choices.length ? <small>Today’s memories</small> : null}
        {choices.length > 0 && <div className="destination-list">
          {!visible.length && (
            <p role="status">No matching memories. New memory is still available.</p>
          )}
          {visible.map((e) => (
            <label key={e.id}>
              <input
                type="radio"
                name="target"
                value={e.id}
                checked={target === e.id}
                onChange={() => setTarget(e.id)}
                disabled={frozen || busy}
              />{" "}
              {e.label}
            </label>
          ))}
        </div>}
      </fieldset>
      <textarea
        ref={draft}
        data-autofocus="true"
        aria-label="Thought or link"
        placeholder="Write a thought or paste a link…"
        value={text}
        disabled={frozen || busy}
        onChange={(e) => setText(e.target.value)}
      />
      <label className="attachment-field">
        {browser ? "Add files, drop or paste" : "Add files or paste"}
        <input ref={input} type="file" multiple disabled={frozen || busy} />
      </label>
      <div id="paste" role="status">
        {attachments.map(({ file }, index) => (
          <div className="row" key={index}>
            <span>{file.name}</span>
            <Button
              disabled={frozen || busy}
              aria-label={`Remove ${file.name}`}
              onClick={() => setAttachments((items) => items.filter((_, i) => i !== index))}
            >
              Remove
            </Button>
          </div>
        ))}
      </div>
      <Button
        icon="voice"
        className="secondary voice-control"
        disabled={frozen || busy}
        onClick={() => run(record)}
      >
        {recording ? "Stop recording" : voice ? "Record again" : "Record voice"}
      </Button>
      <button className="primary" disabled={busy || !reviewed}>
        Save
      </button>
    </form>
  );
}
