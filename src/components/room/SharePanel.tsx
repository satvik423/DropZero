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
    <div className="space-y-5">
      <section className="card rounded-xl p-5">
        <h2 className="label text-neutral-950">Invite people</h2>
        <p className="mt-2 text-xs text-neutral-500">
          Scan the code or share the link to let others join.
        </p>

        <div className="mt-4 flex flex-col items-center gap-4">
          {shareUrl && <QrImage value={shareUrl} />}

          <div className="w-full space-y-2">
            <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5">
              <span className="truncate font-mono text-xs text-neutral-600">{shareUrl}</span>
            </div>
            <div className="flex gap-2">
              <CopyButton text={shareUrl} label="Copy link" className="flex-1" />
              <CopyButton text={roomId} label="Copy code" variant="ghost" className="flex-1" />
            </div>
          </div>

          <div className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-3 text-center">
            <span className="label text-neutral-400">Room code</span>
            <div className="mt-1.5 font-mono text-lg font-semibold tracking-[0.2em] text-neutral-950">
              {formatRoomCode(roomId)}
            </div>
          </div>
        </div>
      </section>

      <section className="card rounded-xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="label text-neutral-950">Participants</h2>
          <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600">
            {peers.length + 1}
          </span>
        </div>

        <ul className="mt-3 space-y-1.5">
          <ParticipantRow name={selfName} you ready />
          {peers.map((p) => (
            <ParticipantRow key={p.id} name={p.name} ready={p.ready} />
          ))}
          {peers.length === 0 && (
            <li className="rounded-lg border border-dashed border-neutral-200 px-3 py-4 text-center text-xs text-neutral-400">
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
    <li className="flex items-center gap-3 rounded-lg border border-neutral-200 bg-white px-3 py-2">
      <span className="grid h-7 w-7 place-items-center rounded-full bg-neutral-950 text-xs font-semibold text-white">
        {name.slice(0, 1).toUpperCase()}
      </span>
      <span className="flex-1 truncate text-sm text-neutral-800">
        {name}
        {you && <span className="ml-1.5 text-xs text-neutral-400">(you)</span>}
      </span>
      <span
        className={`h-2 w-2 rounded-full ${ready ? "bg-emerald-500" : "bg-amber-500 animate-pulse"}`}
        title={ready ? "Connected" : "Connecting…"}
      />
    </li>
  );
}
