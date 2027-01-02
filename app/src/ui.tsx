import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { decode } from "../library.mjs";
import type { CaptureEvent, Library } from "../library.mjs";
import { Icon } from "./icons";
import type { IconName } from "./icons";
export function Button({
  icon,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: IconName;
  children: ReactNode;
}) {
  return (
    <button type="button" {...props}>
      {icon && <Icon name={icon} />} {children}
    </button>
  );
}
export const BrowserContext = createContext(false);
export function useDeviceLabel() {
  const local = useContext(BrowserContext) ? "This browser" : "This device";
  return useCallback((lib: Library, id: string) =>
    (id === lib.device ? local : "Device") + " · " + id.slice(0, 6), [local]);
}
export function useBlob(event: CaptureEvent, mime: string) {
  const [url, setUrl] = useState("");
  useLayoutEffect(() => {
    const next = URL.createObjectURL(
      new Blob([decode(event.data)], { type: mime }),
    );
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [event.data, mime]);
  return url;
}
function Photo({ event }: { event: CaptureEvent }) {
  const uri = useBlob(event, event.mime);
  return <img alt={event.name} src={uri || undefined} />;
}
export function Preview({ event }: { event: CaptureEvent }) {
  return event.kind === "Photo" ? (
    <Photo event={event} />
  ) : (
    <Icon
      name={
        { Voice: "voice", Note: "note", Link: "link", File: "file" }[
          event.kind
        ] as IconName
      }
    />
  );
}
export function Modal({
  title,
  children,
  feedback,
  busy,
  close,
  wide = false,
}: {
  title: string;
  children: ReactNode;
  feedback: string;
  busy: boolean;
  close: () => void;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current!;
    opener.current = document.activeElement as HTMLElement;
    el.showModal();
    el.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => {
      if (el.open) el.close();
      if (opener.current?.isConnected) opener.current.focus();
    };
  }, []);
  return (
    <dialog
      id="modal"
      ref={ref}
      aria-labelledby="dialogTitle"
      className={wide ? "detail-dialog" : undefined}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="row dialog-heading">
        <h2 id="dialogTitle">{title}</h2>
        <Button
          icon="close"
          className="icon-button"
          disabled={busy}
          onClick={close}
        >
          <span className="sr">Close</span>
        </Button>
      </div>
      {children}
      <p id="feedback" role="alert">
        {feedback}
      </p>
    </dialog>
  );
}
