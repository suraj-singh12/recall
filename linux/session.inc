  function applySnapshot({library, revision}) {
    setBox(true);
    setLib(library);
    setKeys(revision);
  }
  function forget() {
    setDialog(null);
    setLib(undefined);
    setKeys(undefined);
    resetView();
  }
  useEffect(() => {
    if (!keys) return;
    let live = true;
    const refresh = async () => {
      if (running.current) return;
      const valid = await authority.current(keys).catch(() => false);
      if (live && !valid && !running.current) {
        forget();
        await authority.lock();
      }
    };
    window.addEventListener("focus", refresh);
    return () => {live = false; window.removeEventListener("focus", refresh)};
  }, [keys]);
  async function unlock(password, confirm) {
    if (!box && password !== confirm) throw Error("Passphrases do not match.");
    applySnapshot(await (box ? authority.unlock(password) : authority.create(password)));
  }
  async function recover(file, password) {
    if (file.size > limit * 1.35) throw Error("Backup too large.");
    applySnapshot(await authority.restore(keys ?? null, JSON.parse(await file.text()), password));
    setDialog(null);
    resetView();
    toast("Restored on this device");
  }
  async function commit(next, events, first) {
    applySnapshot(await authority.commit(keys, events));
    resetView(first.day);
    setDialog(null);
    toast("Saved on this device");
  }
  function exportBackup() {
    run(() => authority.exportBackup(keys));
  }
  function removeMemory(root) {
    if (!window.confirm("Delete this memory and all its captures from this device? This cannot be undone.")) return;
    run(async () => {
      applySnapshot(await authority.deleteMemory(keys, root));
      setDialog(null);
      toast("Memory deleted from this device");
    });
  }
  useEffect(() => {
    function captureShortcut(event) {
      if (event.ctrlKey && event.shiftKey && event.code === "KeyN" && keys && !dialog && !event.repeat) {
        event.preventDefault();
        show({kind: "capture"});
      }
    }
    window.addEventListener("keydown", captureShortcut);
    return () => window.removeEventListener("keydown", captureShortcut);
  }, [keys, dialog]);
