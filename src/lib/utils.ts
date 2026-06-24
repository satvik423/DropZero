export function formatBytes(bytes: number, dp = 1): string {
  if (!bytes || bytes < 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(sizes.length - 1, Math.floor(Math.log(bytes) / Math.log(k)));
  const value = bytes / Math.pow(k, i);
  return `${value.toFixed(i === 0 ? 0 : dp)} ${sizes[i]}`;
}

/** Unambiguous lowercase alphabet (no 0/o/1/l/i) for human-shareable room codes. */
const CODE_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

export function genRoomCode(length = 8): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  let out = "";
  for (const b of bytes) out += CODE_ALPHABET[b % CODE_ALPHABET.length];
  return out;
}

/** Display a code grouped in fours, e.g. "abcd-efgh". */
export function formatRoomCode(code: string): string {
  return code.replace(/(.{4})(?=.)/g, "$1-");
}

const ADJECTIVES = [
  "swift", "calm", "bright", "brave", "lunar", "amber", "cobalt", "violet",
  "quiet", "rapid", "noble", "solar", "misty", "crisp", "vivid", "bold",
];
const ANIMALS = [
  "otter", "falcon", "lynx", "heron", "fox", "ibex", "raven", "koi",
  "panda", "moth", "wren", "seal", "hare", "owl", "deer", "crane",
];

export function randomName(): string {
  const pick = <T>(arr: T[]) =>
    arr[crypto.getRandomValues(new Uint32Array(1))[0] % arr.length];
  const adj = pick(ADJECTIVES);
  return `${adj[0].toUpperCase()}${adj.slice(1)} ${(() => {
    const a = pick(ANIMALS);
    return a[0].toUpperCase() + a.slice(1);
  })()}`;
}

export function uid(): string {
  return crypto.randomUUID();
}
