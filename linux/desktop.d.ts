interface Window {
  __RECALL_CAPTURE_ON_LAUNCH__?: boolean;
  __TAURI__: {
    core: { invoke<T>(command: "authority", args: { action: { op: string } }): Promise<T>;
      invoke<T>(command: "take_drop", args: Record<string, never>): Promise<T>;
    };
  };
}
declare module "*.css";
