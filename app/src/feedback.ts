import type { AuthorityCode } from "../authority.mjs";

// Only renderer-authored validation copy may reach the UI verbatim.
export class InputError extends Error {}
const messages: Record<AuthorityCode, string> = {
  locked: "Library locked. Reload to unlock.",
  stale: "Library changed in another tab. Reload to unlock the latest version.",
  invalid: "Invalid capture or backup. Check the selection and try again.",
  capacity: "Local library limit reached. Export a backup. Nothing saved.",
  storage: "Storage unavailable or full. Nothing saved.",
  credentials: "Wrong passphrase or damaged backup. Nothing changed.",
  busy: "Library busy. Try again shortly.",
  conflict: "This capture conflicts with a previous save. Reload and check your library.",
};
export function feedbackFor(error: unknown) {
  if (error instanceof InputError) return error.message;
  if (error && typeof error === "object" && "code" in error &&
      typeof error.code === "string" && Object.hasOwn(messages, error.code))
    return messages[error.code as AuthorityCode];
  return "Could not complete the operation. Check your library and try again.";
}
