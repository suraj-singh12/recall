import { InputError } from "./feedback";
import { useContext, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { FormEvent, Ref } from "react";
import { capture, content, day, limit } from "../library.mjs";
import type {
  CaptureEvent,
  Kind,
  Library,
} from "../library.mjs";
import { BrowserContext, Button } from "./ui";
export type Run = (work: () => Promise<void> | void) => void;
// Never retain a library, memory target or previous event IDs in a paused draft.
export type Draft = {
  account: string;
  text: string;
  attachments: { file: File; source: string }[];
  voice: File | null;
};
export function Capture({
  pause,
  resumed,
  lib,
  busy,
  run,
  commit,
}: {
  pause: Ref<() => Draft | null>;
  resumed: Draft | undefined;
  lib: Library;
  busy: boolean;
  run: Run;
  commit: (events: CaptureEvent[]) => Promise<void>;
}) {
  const browser = useContext(BrowserContext);
  const [text, setText] = useState(resumed?.text ?? ""),
    [target, setTarget] = useState<string | null>(resumed ? null : ""),
    [choiceDay, setChoiceDay] = useState(() => day(new Date())),
    [attachments, setAttachments] = useState(() =>
      resumed?.attachments ?? [],
    ),
    [voice, setVoice] = useState<File | null>(resumed?.voice ?? null),
    [recording, setRecording] = useState(false),
    [frozen, setFrozen] = useState(false);
  const input = useRef<HTMLInputElement>(null),
    attempt = useRef<CaptureEvent[] | null>(null),
    recorder = useRef<MediaRecorder | null>(null),
    alive = useRef(true);
  useImperativeHandle(pause, () => () => {
    const files = Array.from(input.current?.files ?? [], file => ({ file, source: "Upload" }));
    if (!text && !files.length && !attachments.length && !voice) return null;
    return { account: lib.account, text, attachments: [...files, ...attachments], voice };
  });
  useEffect(() => {
    alive.current = true;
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
  const choices = lib.events.filter(
    (e) => e.day === choiceDay && e.target === null,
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
        if (chunks.length)
          setVoice(
            new File(chunks, "voice.webm", {
              type: active.mimeType || chunks[0]!.type,
            }),
          );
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
    if (recorder.current) throw new InputError("Stop recording first.");
    if (!attempt.current) {
      const files = [
        ...Array.from(input.current?.files || [], (file) => ({ file, source: "Upload" })),
        ...attachments,
      ];
      if (!text.trim() && !files.length && !voice)
        throw new InputError("Add a capture first.");
      if (
        files.reduce((n, { file }) => n + file.size, voice?.size ?? 0) + text.length >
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
        batch.push(e);
        destination ??= e.id;
      }
      if (text.trim())
        await add(
          new TextEncoder().encode(text),
          "capture.txt",
          "text/plain",
          browser ? "Browser input" : "Desktop input",
          /^https?:\/\/\S+$/i.test(text) ? "Link" : "Note",
        );
      for (const { file, source } of files)
        await add(
          new Uint8Array(await file.arrayBuffer()),
          file.name,
          file.type || "application/octet-stream",
          source,
          /^image\/(png|jpeg|webp|gif)$/.test(file.type) ? "Photo" : "File",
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
      onPaste={(e) => {
        if (e.clipboardData.files.length && !frozen && !busy) {
          e.preventDefault();
          const files = Array.from(e.clipboardData.files, (file) => ({ file, source: "Paste" }));
          setAttachments((previous) => [...previous, ...files]);
        }
      }}
    >
      {resumed && <p role="status">
        Draft recovered. Check for a previous save and choose a destination again.
      </p>}
      <textarea
        data-autofocus="true"
        aria-label="Thought or link"
        placeholder="Write a thought or paste a link…"
        value={text}
        disabled={frozen || busy}
        onChange={(e) => setText(e.target.value)}
      />
      <label className="attachment-field">
        Add files or photos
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
      <fieldset>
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
        {choices.map((e) => (
          <label key={e.id}>
            <input
              type="radio"
              name="target"
              value={e.id}
              checked={target === e.id}
              onChange={() => setTarget(e.id)}
              disabled={frozen || busy}
            />{" "}
            {e.time + " · " + content(e).slice(0, 50)}
          </label>
        ))}
      </fieldset>
      <button className="primary" disabled={busy}>
        Save
      </button>
    </form>
  );
}
