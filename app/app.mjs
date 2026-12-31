import {
  append,
  capture,
  content,
  day,
  decode,
  derive,
  empty,
  group,
  limit,
  matches,
  open,
  seal,
  store,
} from "./library.mjs";
import { orderEvents, captureTime, groupTime } from "./order.mjs";
const $ = (s) => document.querySelector(s);
const root = $("#root"),
  modal = $("#modal");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const btn = (action, label, icon = "", cls = "") =>
  `<button type="button" data-action="${action}" class="${cls}">${icon ? ic(icon) : ""}${label}</button>`;
const systemDark = matchMedia("(prefers-color-scheme: dark)");
const modes = ["Light", "Dark", "System"];
const preference = "recall.appearance";
let appearance = "System";
try {
  const saved = localStorage.getItem(preference);
  if (modes.includes(saved)) appearance = saved;
} catch {
  // Browser storage restrictions must not prevent startup.
}
function applyAppearance() {
  const dark =
    appearance === "Dark" || (appearance === "System" && systemDark.matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  for (const button of modal.querySelectorAll("[data-theme-choice]"))
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.themeChoice === appearance),
    );
}
systemDark.addEventListener("change", applyAppearance);
applyAppearance();
const today = () => day(new Date());
let db,
  box,
  lib,
  keys,
  date = today(),
  query = "",
  section = "today",
  mode = "Glance",
  device = "",
  busy = false,
  timer;
let urls = [];
function url(blob) {
  const u = URL.createObjectURL(blob);
  urls.push(u);
  return u;
}
function clearUrls() {
  urls.forEach((u) => URL.revokeObjectURL(u));
  urls = [];
}
function notify(message) {
  clearTimeout(timer);
  $("#notice").textContent = "";
  const node = modal.open ? $("#feedback") : $("#notice");
  node.textContent = message;
  timer = setTimeout(() => (node.textContent = ""), 6500);
}
async function run(fn) {
  if (busy) return;
  busy = true;
  try {
    await fn();
  } catch (error) {
    notify(error.message);
  } finally {
    busy = false;
  }
}
const brand = logo;
function gate() {
  clearUrls();
  lib = keys = undefined;
  root.innerHTML = `<section class="gate"><strong class="brand">${brand}</strong>
 <h1>${box ? "Unlock your library" : "Create a local library"}</h1>
 <p>Only in this browser profile. Keep your passphrase and an encrypted backup. Clearing site data can erase everything here.</p>
 <form id="unlock"><label>Passphrase<input type="password" required ${box ? "" : 'minlength="12" placeholder="At least 12 characters"'} autocomplete="off"></label>
 ${box ? "" : '<label>Confirm passphrase<input type="password" required autocomplete="off"></label>'}
 <button class="primary">${box ? "Unlock" : "Create library"}</button></form>
 ${box ? "" : btn("restore", "Restore encrypted backup", "file", "secondary")}</section>`;
  $("#unlock input").focus();
}
async function unlock(form) {
  const password = form.elements[0].value;
  if (box) ({ lib, keys } = await open(box, password));
  else {
    if (password !== form.elements[1].value)
      throw Error("Passphrases do not match.");
    const next = empty(),
      secret = await derive(password);
    box = await db(undefined, await seal(next, secret));
    lib = next;
    keys = secret;
  }
  home();
}
function home() {
  root.innerHTML = `<aside aria-label="Recall navigation"><strong class="brand">${brand}</strong>${btn("today", "Today", "today")}${btn("search", "Search", "search")}<div class="spacer"></div>${btn("settings", "Settings", "settings")}<small>Local library</small></aside>
 <section class="workspace"><header><label class="search">${ic("search")}<input type="search" aria-label="Find anything" placeholder="Find anything…" value="${esc(query)}"></label>${btn("capture", '<span class="capture-label">Capture</span>', "plus", "primary capture-button")}</header>
 <div id="feed"></div></section>`;
  $("input[type=search]").oninput = (e) => {
    query = e.target.value;
    section = "search";
    feed();
  };
  feed();
}
const deviceLabel = (id) =>
  (id === lib.device ? "This browser" : "Device") + " · " + id.slice(0, 6);
const displayDate = () =>
  new Date(date + "T12:00").toLocaleDateString("en-GB", {
    weekday: "long",
    month: "long",
    day: "numeric",
    ...(date.slice(0, 4) !== today().slice(0, 4) ? { year: "numeric" } : {}),
  });
function formats(items) {
  return [...new Set(items.map((e) => e.kind))]
    .map((k) => {
      const n = items.filter((e) => e.kind === k).length;
      return n + " " + k.toLowerCase() + (n > 1 ? "s" : "");
    })
    .join(" · ");
}
function preview(e) {
  if (e.kind === "Photo")
    return `<img alt="${esc(e.name)}" src="${url(new Blob([decode(e.data)], { type: e.mime }))}">`;
  return ic(
    { Voice: "voice", Note: "note", Link: "link", File: "file" }[e.kind],
  );
}
function glanceMedia(items) {
  const photos = items.filter((e) => e.kind === "Photo").slice(0, 2);
  const voice = items.some((e) => e.kind === "Voice");
  if (!photos.length && !voice) return "";
  return `<div class="previews">${photos.map(preview).join("")}${voice ? `<span class="voice-preview">${ic("voice")} Voice</span>` : ""}</div>`;
}
function glanceDevices(items) {
  const labels = [...new Set(items.map((e) => e.device))].map(deviceLabel);
  const shown = labels.slice(0, 2).join(" · ");
  return shown + (labels.length > 2 ? ` +${labels.length - 2} devices` : "");
}
let groups = [];
function feed() {
  const active = document.activeElement;
  const restoreFocus =
    active?.closest("#feed") &&
    (active.id === "device"
      ? "#device"
      : active.type === "date"
        ? "input[type=date]"
        : active.dataset.action
          ? '[data-action="' + active.dataset.action + '"]'
          : null);
  clearUrls();
  const searching = section === "search" || query.trim() !== "";
  for (const name of ["today", "search"]) {
    const nav = $(`aside [data-action="${name}"]`);
    if ((name === "search") === searching) nav.setAttribute("aria-current", "page");
    else nav.removeAttribute("aria-current");
  }
  const events = orderEvents(
    lib.events.filter(
      (e) =>
        (!device || e.device === device) &&
        (searching ? matches(e, query) : e.day === date),
    ),
    searching,
  );
  groups = Array.from(Map.groupBy(events, group).values());
  const visibleDeviceCount = new Set(events.map((e) => e.device)).size;
  const devices = [...new Set(lib.events.map((e) => e.device))];
  const emptyMessage = !searching
    ? "No captures on this day."
    : !lib.events.length
      ? "No captures in this library yet."
      : device
        ? "No matches on this device. Try all devices or a different keyword."
        : "No matches. Try a different keyword or date.";
  $("#feed").innerHTML =
    `<div class="row feed-heading"><div class="feed-title"><small>${searching ? "Your local library" : displayDate()}</small><h1>${searching ? "Search" : date === today() ? "Today" : date}</h1>
 <span role="status">${groups.length} ${groups.length === 1 ? "memory" : "memories"} · ${events.length} ${events.length === 1 ? "capture" : "captures"}</span>${events.length ? `<span class="device-count"> · ${visibleDeviceCount} ${visibleDeviceCount === 1 ? "device" : "devices"}</span>` : ""}</div>
 ${searching ? btn("today", "Clear", "", "secondary") : `<div class="controls date-controls">${btn("prev", '<span class="sr">Previous day</span>', "left")}<input aria-label="Pick date" type="date" value="${date}" max="${today()}">${btn("next", '<span class="sr">Next day</span>', "right")}</div>`}</div>
 ${groups.length ? `<section class="summary" aria-label="Time rail">${groups.map((g, i) => `<button data-jump="${i}"><time>${groupTime(g, searching)}</time>${esc(formats(g))}</button>`).join("")}</section>` : ""}
 <div class="row feed-controls"><select aria-label="Device" id="device"><option value="">All devices</option>${devices.map((d) => `<option value="${esc(d)}" ${device === d ? "selected" : ""}>${esc(deviceLabel(d))}</option>`).join("")}</select>
 <div class="controls view-controls" role="group" aria-label="View">${["Glance", "Timeline"].map((k) => btn(k, k, k === "Glance" ? "grid" : "list", mode === k ? "selected" : "")).join("")}</div></div>
 ${events.length ? "" : `<p class="empty">${emptyMessage}</p>`}
 <div class="cards ${mode}">${
   mode === "Glance"
     ? groups
         .map(
           (g, i) =>
             `<button class="card" id="jump${i}" data-memory="${i}"><span class="card-time">${captureTime(g[0], searching)} · ${g.length} ${g.length === 1 ? "capture" : "captures"}</span><strong>${esc(content(g[0]).slice(0, 120))}</strong><div class="card-body">${glanceMedia(g)}<small>${esc(formats(g))}</small></div><span class="card-devices">${esc(glanceDevices(g))}</span></button>`,
         )
         .join("")
     : events
         .map((e) => {
           const i = groups.findIndex((g) => g.includes(e));
           return `<button class="entry" ${groups[i][0] === e ? 'id="jump' + i + '"' : ""} data-memory="${i}" data-index="${groups[i].indexOf(e)}"><time>${captureTime(e, searching)}</time><div class="entry-preview">${preview(e)}</div><div class="entry-copy"><span>${esc(content(e).slice(0, 100))}</span><small>${esc(e.kind + " · " + deviceLabel(e.device))}</small></div>${ic("chev")}</button>`;
         })
         .join("")
 }</div>`;
  for (const action of ["Glance", "Timeline"]) {
    $(`[data-action="${action}"]`).setAttribute(
      "aria-pressed",
      String(action === mode),
    );
  }
  if (!searching) {
    $('[data-action="next"]').disabled = date >= today();
    $('[data-action="prev"]').disabled = date <= "0001-01-01";
    $("input[type=date]").min = "0001-01-01";
  }
  if (restoreFocus) {
    const control = $(restoreFocus);
    (control?.disabled ? $("input[type=date]") : control)?.focus({
      preventScroll: true,
    });
  }
  $("#device").onchange = (e) => {
    device = e.target.value;
    feed();
  };
  if (!searching)
    $("input[type=date]").onchange = (e) => {
      if (e.target.value && e.target.validity.valid) {
        date = e.target.value;
        feed();
      } else e.target.value = date;
    };
}
function dialog(title, html) {
  modal.innerHTML = `<div class="row dialog-heading"><h2 id="dialogTitle">${title}</h2>${btn("close", '<span class="sr">Close</span>', "close", "icon-button")}</div>${html}<p id="feedback" role="alert"></p>`;
  $("#notice").textContent = "";
  if (!modal.open) modal.showModal();
}
function detail(list, i) {
  const moving = modal.open;
  const e = list[i],
    link = e.kind === "Link" && /^https?:\/\//i.test(content(e));
  const uri = url(
    new Blob([decode(e.data)], {
      type: e.kind === "Voice" ? e.mime : "application/octet-stream",
    }),
  );
  dialog(
    "Memory",
    `<div class="detail"><div class="items" aria-label="Captures in this memory">${list.map((item, n) => btn("item" + n, esc(content(item).slice(0, 64)), "", i === n ? "selected" : "")).join("")}</div>
 <article><small class="detail-kind">${e.kind} · ${i + 1} of ${list.length}</small>
 <p>${esc(content(e))}</p>${e.kind === "Photo" ? preview(e) : e.kind === "Voice" ? `<audio controls src="${uri}"></audio>` : link ? `<a target="_blank" rel="noreferrer" href="${esc(content(e))}">Open link</a>` : ""}
 <p class="detail-meta">${esc(e.day + " · " + e.time + " · " + e.source + " · " + deviceLabel(e.device))}</p>
 <details><summary>Original details</summary>${esc(e.at + " · " + e.mime + " · " + decode(e.data).length + " bytes · SHA-256 " + e.hash)}</details>
 <a class="secondary original-download" download="${esc(e.name)}" href="${uri}">${ic("file")} Download original</a></article></div>
 <div class="row dialog-footer">${btn("close", "Back", "left", "secondary")}${i ? btn("item" + (i - 1), "Previous", "", "secondary") : ""}${i + 1 < list.length ? btn("item" + (i + 1), "Next", "right", "secondary") : ""}</div>`,
  );
  if (moving) {
    const heading = modal.querySelector("article small");
    heading.tabIndex = -1;
    heading.focus();
  }
  modal
    .querySelectorAll("[data-action^=item]")
    .forEach(
      (b) =>
        (b.onclick = () => detail(list, Number(b.dataset.action.slice(4)))),
    );
}
let recording, voice, pasted, attempt;
function destinations(date, selected = "") {
  const choices = lib.events.filter(
    (e) => e.day === date && e.target === null,
  );
  return `<legend>Save to</legend>
 <label><input type="radio" name="target" value="" ${selected === "" ? "checked" : ""}> New memory</label>
 ${choices.map((e) => `<label><input type="radio" name="target" value="${esc(e.id)}" ${selected === e.id ? "checked" : ""}> ${esc(e.time + " · " + content(e).slice(0, 50))}</label>`).join("")}`;
}
function compose() {
  dialog(
    "Capture",
    `<form id="save"><textarea aria-label="Thought or link" placeholder="Write a thought or paste a link…" autofocus></textarea>
 <label class="attachment-field">Add files or photos<input type="file" multiple></label><div id="paste" role="status"></div>
 ${btn("voice", "Record voice", "voice", "secondary voice-control")}
 <fieldset>${destinations(today())}</fieldset>
 <button class="primary">Save</button></form>`,
  );
  $("#save").onpaste = (e) => {
    if (e.clipboardData.files.length) {
      e.preventDefault();
      pasted = [...e.clipboardData.files];
      $("#paste").textContent = pasted.map((f) => f.name).join(", ");
    }
  };
}
function stop() {
  recording?.stream.getTracks().forEach((t) => t.stop());
}
async function record() {
  const button = $("[data-action=voice]");
  if (recording) {
    recording.stop();
    stop();
    return;
  }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch {
    throw Error(
      "Microphone unavailable. Check permission or attach a recording.",
    );
  }
  if (!button.isConnected || !modal.open) {
    stream.getTracks().forEach((t) => t.stop());
    return;
  }
  try {
    const recorder = (recording = new MediaRecorder(stream));
    recorder.ondataavailable = (e) => {
      if (recording === recorder) {
        voice = new File([e.data], "voice.webm", { type: e.data.type });
        button.textContent = "Record again";
        recording = null;
      }
    };
    recorder.start();
    button.textContent = "Stop recording";
  } catch (err) {
    recording = null;
    stream.getTracks().forEach((t) => t.stop());
    throw err;
  }
}
async function save(form) {
  if (recording) throw Error("Stop recording first.");
  const next = { ...lib, events: [...lib.events] };
  let sealed;
  if (!attempt) {
    const files = [
      ...form.querySelector("input[type=file]").files,
      ...(pasted ?? []),
    ];
    const text = form.querySelector("textarea").value;
    if (!text.trim() && !files.length && !voice)
      throw Error("Add a capture first.");
    if (
      files.reduce((n, f) => n + f.size, voice?.size ?? 0) + text.length >
        limit ||
      files.some((f) => !f.size || f.size > 8388608) ||
      voice?.size > 8388608
    )
      throw Error("Choose nonempty files up to 8 MiB each.");
    const now = new Date(),
      captureDay = day(now),
      selected = form.querySelector('input[name="target"]:checked');
    if (!selected) throw Error("Choose a destination to save your draft.");
    let target = selected.value || null;
    if (
      target &&
      !lib.events.some(
        (e) => e.id === target && e.target === null && e.day === captureDay,
      )
    ) {
      const fieldset = form.querySelector("fieldset");
      fieldset.innerHTML = destinations(captureDay, null);
      fieldset.querySelector("input").focus();
      throw Error(
        "That memory is from a previous day. Choose a destination to save your draft.",
      );
    }
    const batch = [];
    async function add(...args) {
      const e = await capture(lib, target, ...args, now);
      batch.push(e);
      target ??= e.id;
    }
    if (text.trim())
      await add(
        new TextEncoder().encode(text),
        "capture.txt",
        "text/plain",
        "Browser input",
        /^https?:\/\/\S+$/i.test(text) ? "Link" : "Note",
      );
    for (const file of files)
      await add(
        new Uint8Array(await file.arrayBuffer()),
        file.name,
        file.type || "application/octet-stream",
        pasted?.includes(file) ? "Paste" : "Upload",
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
    // Validate and seal the complete batch before freezing it. Deterministic
    // preparation errors, including the serialized cap, leave the editor usable.
    for (const event of batch) append(next, event);
    sealed = await seal(next, keys);
    attempt = batch;
    form
      .querySelectorAll("input,textarea,button[type=button]")
      .forEach((el) => (el.disabled = true));
  } else {
    for (const event of attempt) append(next, event);
    sealed = await seal(next, keys);
  }
  box = await db(box, sealed);
  lib = next;
  date = attempt[0].day;
  device = query = "";
  section = "today";
  modal.close();
  home();
  notify("Saved on this device");
}
function restore() {
  dialog(
    "Restore encrypted backup",
    '<p>Choose an encrypted backup and enter its original passphrase. Existing memories are never replaced.</p><form id="import"><label>Backup<input type="file" required></label><label>Backup passphrase<input type="password" autocomplete="off" required></label><button class="primary">Restore</button></form>',
  );
}
async function recover(form) {
  if (lib?.events.length) throw Error("Use a fresh profile to restore.");
  const file = form.elements[0].files[0];
  if (file.size > limit * 1.35) throw Error("Backup too large.");
  let next;
  try {
    next = JSON.parse(await file.text());
  } catch {
    throw Error("Invalid backup. Nothing changed.");
  }
  const state = await open(next, form.elements[1].value);
  // Keep the original provenance of every restored capture. New saves
  // belong to this browser profile, even when appended to an old memory.
  state.lib.device = lib?.device ?? crypto.randomUUID();
  box = await db(box, await seal(state.lib, state.keys));
  lib = state.lib;
  keys = state.keys;
  modal.close();
  home();
  notify("Restored on this device");
}
const actions = {
  close: () => modal.close(),
  capture: compose,
  voice: record,
  restore,
  settings: () => {
    dialog(
      "Settings",
      `<section class="settings-section appearance"><h3 id="appearance">Appearance</h3>
      <div role="group" aria-labelledby="appearance" class="controls">
      ${modes.map((mode) => `<button type="button" data-theme-choice="${mode}">${mode}</button>`).join("")}
      </div></section><section class="settings-section"><h3>Data &amp; privacy</h3><p>${lib.events.length} ${lib.events.length === 1 ? "capture" : "captures"} in this browser. Export regularly; clearing browser data can erase your library.</p><div class="settings-actions">${btn("export", "Export encrypted backup", "file", "secondary")}${lib.events.length ? "" : btn("restore", "Restore encrypted backup", "file", "secondary")}${btn("lock", "Lock library", "lock", "secondary")}</div></section>`,
    );
    applyAppearance();
    for (const button of modal.querySelectorAll("[data-theme-choice]"))
      button.onclick = () => {
        appearance = button.dataset.themeChoice;
        applyAppearance();
        try {
          localStorage.setItem(preference, appearance);
        } catch {
          notify("Appearance changed for this session only.");
        }
      };
  },
  export: () => {
    const a = document.createElement("a");
    a.href = url(
      new Blob([JSON.stringify(box)], { type: "application/octet-stream" }),
    );
    a.download = "Recall-" + today() + ".recall";
    a.click();
  },
  lock: () => {
    modal.close();
    query = device = "";
    section = "today";
    date = today();
    groups = [];
    gate();
  },
  today: () => {
    date = today();
    query = device = "";
    section = "today";
    home();
    $('[data-action="today"]').focus();
  },
  search: () => {
    section = "search";
    feed();
    $("input[type=search]").focus();
  },
  prev: () => shift(-1),
  next: () => shift(1),
  Glance: () => {
    mode = "Glance";
    feed();
  },
  Timeline: () => {
    mode = "Timeline";
    feed();
  },
};
function shift(step) {
  const d = new Date(date + "T12:00");
  d.setDate(d.getDate() + step);
  if (day(d) <= today()) {
    date = day(d);
    feed();
  }
}
document.onclick = (e) => {
  const b = e.target.closest("button");
  if (!b || busy) return;
  const { action, memory, index, jump } = b.dataset;
  if (memory !== undefined) {
    const first = groups[memory][index || 0];
    const list = lib.events.filter(
      (e) => (!device || e.device === device) && group(e) === group(first),
    );
    detail(list, list.indexOf(first));
  } else if (jump !== undefined) $("#jump" + jump).focus();
  else if (Object.hasOwn(actions, action)) run(actions[action]);
};
document.onsubmit = (e) => {
  e.preventDefault();
  const form = e.target;
  run(() => ({ unlock, save, import: recover })[form.id](form));
};
modal.oncancel = (e) => {
  if (busy) e.preventDefault();
};
modal.onclose = () => {
  stop();
  recording = voice = pasted = attempt = null;
  if (!modal.open) modal.replaceChildren();
};
try {
  db = await store();
  box = await db();
  gate();
} catch {
  root.textContent = "Local storage unavailable. Check site permissions.";
}
navigator.serviceWorker
  ?.register("./sw.js")
  .catch(() => notify("Offline reopening unavailable."));
