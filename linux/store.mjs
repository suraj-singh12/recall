// Same async Store contract as app/library.d.mts. No fallback on IPC failure.
export async function store() {
  const { invoke } = window.__TAURI__.core;
  return async (expected, next) => {
    try {
      return (await invoke("vault", {
        expected: expected ?? null, next: next ?? null,
      })) ?? undefined;
    } catch (message) {
      throw Error(String(message));
    }
  };
}
