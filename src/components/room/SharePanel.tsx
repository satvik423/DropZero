"use client";

import { CopyButton } from "../ui/CopyButton";
import { QrImage } from "../ui/QrImage";
import type { PeerInfo } from "@/lib/types";
import { formatRoomCode } from "@/lib/utils";

export function SharePanel({
  roomId,
  shareUrl,
  selfName,
  selfId,
  hostId,
  isHost,
  peers,
  onRemove,
}: {
  roomId: string;
  shareUrl: string;
  selfName: string;
  selfId: string;
  hostId: string;
  isHost: boolean;
  peers: PeerInfo[];
  onRemove: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-5 lg:h-full">
      <section className="card shrink-0 rounded-xl p-5">
        <h2 className="label text-neutral-950 dark:text-neutral-50">Invite people</h2>
        <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
          Scan the code or share the link to let others join.
        </p>

        <div className="mt-4 flex flex-col items-center gap-4">
          {shareUrl && <QrImage value={shareUrl} />}

          <div className="w-full space-y-2">
            <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 dark:border-neutral-800 dark:bg-neutral-800">
              <span className="truncate font-mono text-xs text-neutral-600 dark:text-neutral-300">{shareUrl}</span>
            </div>
            <div className="flex gap-2">
              <CopyButton text={shareUrl} label="Copy link" className="flex-1" />
              <CopyButton text={roomId} label="Copy code" variant="ghost" className="flex-1" />
            </div>
          </div>

          <div className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-3 text-center dark:border-neutral-800 dark:bg-neutral-800">
            <span className="label text-neutral-400 dark:text-neutral-500">Room code</span>
            <div className="mt-1.5 font-mono text-lg font-semibold tracking-[0.2em] text-neutral-950 dark:text-neutral-50">
              {formatRoomCode(roomId)}
            </div>
          </div>
        </div>
      </section>

      <section className="card flex flex-col rounded-xl p-5 lg:min-h-0 lg:flex-1">
        <div className="flex shrink-0 items-center justify-between">
          <h2 className="label text-neutral-950 dark:text-neutral-50">Participants</h2>
          <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
            {peers.length + 1}
          </span>
        </div>

        <ul className="mt-3 max-h-72 space-y-1.5 overflow-y-auto pr-1 lg:max-h-none lg:min-h-0 lg:flex-1">
          <ParticipantRow name={selfName} you ready isHostBadge={selfId === hostId} />
          {peers.map((p) => (
            <ParticipantRow
              key={p.id}
              name={p.name}
              ready={p.ready}
              isHostBadge={p.id === hostId}
              onRemove={isHost && p.id !== hostId ? () => onRemove(p.id) : undefined}
            />
          ))}
          {peers.length === 0 && (
            <li className="rounded-lg border border-dashed border-neutral-200 px-3 py-4 text-center text-xs text-neutral-400 dark:border-neutral-800 dark:text-neutral-500">
              Waiting for others to join…
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}

function ParticipantRow({
  name,
  ready,
  you = false,
  isHostBadge = false,
  onRemove,
}: {
  name: string;
  ready: boolean;
  you?: boolean;
  isHostBadge?: boolean;
  onRemove?: () => void;
}) {
  return (
    <li className="flex items-center gap-3 rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-neutral-800 dark:bg-neutral-900">
      <span className="grid h-7 w-7 place-items-center rounded-full bg-neutral-950 text-xs font-semibold text-white dark:bg-neutral-100 dark:text-neutral-950">
        {name.slice(0, 1).toUpperCase()}
      </span>
      <span className="flex-1 truncate text-sm text-neutral-800 dark:text-neutral-200">
        {name}
        {you && <span className="ml-1.5 text-xs text-neutral-400 dark:text-neutral-500">(you)</span>}
      </span>
      {isHostBadge && (
        <span className="label rounded-full bg-neutral-100 px-2 py-0.5 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
          Host
        </span>
      )}
      <span
        className={`h-2 w-2 rounded-full ${ready ? "bg-emerald-500" : "bg-amber-500 animate-pulse"}`}
        title={ready ? "Connected" : "Connecting…"}
      />
      {onRemove && (
        <button
          onClick={onRemove}
          className="shrink-0 text-neutral-400 transition-colors hover:text-red-600 dark:text-neutral-500"
          aria-label={`Remove ${name}`}
          title={`Remove ${name}`}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      )}
    </li>
  );
}
