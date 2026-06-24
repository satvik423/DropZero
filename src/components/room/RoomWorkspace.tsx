"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "../ui/Logo";
import { Button } from "../ui/Button";
import { ThemeToggle } from "../ui/ThemeToggle";
import { SharePanel } from "./SharePanel";
import { TransferPanel } from "./TransferPanel";
import { useRoom } from "@/lib/useRoom";

const STATUS_META: Record<string, { label: string; dot: string }> = {
  connecting: { label: "Connecting", dot: "bg-amber-500 animate-pulse" },
  connected: { label: "Live", dot: "bg-emerald-500" },
  closed: { label: "Disconnected", dot: "bg-neutral-400" },
  error: { label: "Connection error", dot: "bg-red-500" },
};

export function RoomWorkspace({ roomId, name }: { roomId: string; name: string }) {
  const router = useRouter();
  const { status, selfId, hostId, removed, peers, transfers, sendFiles, removePeer } =
    useRoom(roomId, name);
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    setShareUrl(`${window.location.origin}/room/${roomId}`);
  }, [roomId]);

  if (removed) {
    return (
      <div className="grid min-h-screen place-items-center px-5">
        <div className="card w-full max-w-sm rounded-xl p-8 text-center">
          <div className="mb-7 flex justify-center">
            <Logo />
          </div>
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-red-200 bg-red-50 text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <line x1="17" y1="8" x2="22" y2="13" />
              <line x1="22" y1="8" x2="17" y2="13" />
            </svg>
          </div>
          <h1 className="mt-5 text-xl font-bold uppercase tracking-tight text-neutral-950 dark:text-neutral-50">
            Removed from room
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
            The host removed you from this room. Your connection has been closed and you
            can&rsquo;t rejoin it. You can still create or join another room.
          </p>
          <div className="mt-6">
            <Button
              size="lg"
              className="w-full uppercase"
              onClick={() => router.push("/")}
            >
              Back to home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const readyCount = peers.filter((p) => p.ready).length;
  const meta = STATUS_META[status] ?? STATUS_META.connecting;
  const isHost = selfId === hostId;

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-5 lg:h-screen lg:overflow-hidden">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-neutral-200 py-4 dark:border-neutral-800 sm:gap-4">
        <Logo />
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <span className="label inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-2 text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
            <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
            <span className="hidden sm:inline">{meta.label}</span>
            <span className="hidden text-neutral-300 dark:text-neutral-600 sm:inline">·</span>
            {readyCount}
            <span className="hidden sm:inline">&nbsp;connected</span>
          </span>
          <Button variant="danger" size="sm" className="uppercase" onClick={() => router.push("/")}>
            Leave
          </Button>
        </div>
      </header>

      <div className="grid flex-1 gap-5 py-6 lg:min-h-0 lg:grid-cols-[340px_1fr] lg:overflow-hidden">
        <aside className="min-h-0 min-w-0 lg:overflow-hidden">
          <SharePanel
            roomId={roomId}
            shareUrl={shareUrl}
            selfName={name}
            selfId={selfId}
            hostId={hostId}
            isHost={isHost}
            peers={peers}
            onRemove={removePeer}
          />
        </aside>
        <main className="min-h-0 min-w-0 lg:overflow-hidden">
          <TransferPanel peers={peers} transfers={transfers} onSend={sendFiles} />
        </main>
      </div>

      {/* Footer — mirrors the header's height (py-4 + h-8 content row). Empty for now. */}
      <footer className="flex shrink-0 items-center justify-between gap-4 border-t border-neutral-200 py-4 dark:border-neutral-800">
        <div className="h-8" />
      </footer>
    </div>
  );
}
