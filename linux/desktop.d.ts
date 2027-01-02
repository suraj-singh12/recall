interface Window {
  __TAURI__: {
    core: { invoke<T>(command: "authority", args: { action: { op: string } }): Promise<T> };
  };
}
declare module "*.css";
