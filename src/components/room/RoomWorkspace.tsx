"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "../ui/Logo";
import { Button } from "../ui/Button";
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
  const { status, peers, transfers, sendFiles } = useRoom(roomId, name);
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    setShareUrl(`${window.location.origin}/room/${roomId}`);
  }, [roomId]);

  const readyCount = peers.filter((p) => p.ready).length;
  const meta = STATUS_META[status] ?? STATUS_META.connecting;

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16">
      <header className="flex items-center justify-between gap-4 border-b border-neutral-200 py-4">
        <Logo />
        <div className="flex items-center gap-3">
          <span className="label inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-2 text-neutral-700">
            <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
            {meta.label}
            <span className="text-neutral-300">·</span>
            {readyCount} connected
          </span>
          <Button variant="danger" size="sm" className="uppercase" onClick={() => router.push("/")}>
            Leave
          </Button>
        </div>
      </header>

      <div className="grid gap-5 pt-6 lg:grid-cols-[340px_1fr]">
        <aside>
          <SharePanel roomId={roomId} shareUrl={shareUrl} selfName={name} peers={peers} />
        </aside>
        <main>
          <TransferPanel peers={peers} transfers={transfers} onSend={sendFiles} />
        </main>
      </div>
    </div>
  );
}
