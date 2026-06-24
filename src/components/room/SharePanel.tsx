"use client";

import { CopyButton } from "../ui/CopyButton";
import { QrImage } from "../ui/QrImage";
import type { PeerInfo } from "@/lib/types";
import { formatRoomCode } from "@/lib/utils";

export function SharePanel({
  roomId,
  shareUrl,
  selfName,
  peers,
}: {
  roomId: string;
  shareUrl: string;
  selfName: string;
  peers: PeerInfo[];
}) {
  return (
    <div className="space-y-4">
      <section className="card rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-white">Invite people</h2>
        <p className="mt-1 text-xs text-zinc-400">
          Scan the code or share the link to let others join.
        </p>

        <div className="mt-4 flex flex-col items-center gap-4">
          {shareUrl && <QrImage value={shareUrl} />}

          <div className="w-full space-y-2">
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-3 py-2">
              <span className="truncate font-mono text-xs text-zinc-300">{shareUrl}</span>
            </div>
            <div className="flex gap-2">
              <CopyButton text={shareUrl} label="Copy link" className="flex-1" />
              <CopyButton text={roomId} label="Copy code" variant="ghost" className="flex-1" />
            </div>
          </div>

          <div className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-center">
            <span className="text-[10px] uppercase tracking-wider text-zinc-500">Room code</span>
            <div className="font-mono text-lg tracking-[0.2em] text-white">
              {formatRoomCode(roomId)}
            </div>
          </div>
        </div>
      </section>

      <section className="card rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Participants</h2>
          <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-xs text-zinc-300">
            {peers.length + 1}
          </span>
        </div>

        <ul className="mt-3 space-y-1.5">
          <ParticipantRow name={selfName} you ready />
          {peers.map((p) => (
            <ParticipantRow key={p.id} name={p.name} ready={p.ready} />
          ))}
          {peers.length === 0 && (
            <li className="rounded-xl border border-dashed border-white/10 px-3 py-4 text-center text-xs text-zinc-500">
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
}: {
  name: string;
  ready: boolean;
  you?: boolean;
}) {
  return (
    <li className="flex items-center gap-3 rounded-xl bg-white/[0.03] px-3 py-2">
      <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-brand-500/40 to-accent-500/40 text-xs font-semibold text-white">
        {name.slice(0, 1).toUpperCase()}
      </span>
      <span className="flex-1 truncate text-sm text-zinc-200">
        {name}
        {you && <span className="ml-1.5 text-xs text-zinc-500">(you)</span>}
      </span>
      <span
        className={`h-2 w-2 rounded-full ${
          ready ? "bg-emerald-400" : "bg-amber-400 animate-pulse"
        }`}
        title={ready ? "Connected" : "Connecting…"}
      />
    </li>
  );
}
