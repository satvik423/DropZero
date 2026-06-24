"use client";

import { useRef, useState } from "react";
import { Button } from "../ui/Button";
import { TransferRow } from "./TransferRow";
import type { PeerInfo, SendTarget, Transfer } from "@/lib/types";
import { formatBytes } from "@/lib/utils";

export function TransferPanel({
  peers,
  transfers,
  onSend,
}: {
  peers: PeerInfo[];
  transfers: Transfer[];
  onSend: (files: File[], target: SendTarget) => void;
}) {
  const [staged, setStaged] = useState<File[]>([]);
  const [target, setTarget] = useState<SendTarget>("all");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const readyPeers = peers.filter((p) => p.ready);
  const canSend =
    staged.length > 0 &&
    (target === "all" ? readyPeers.length > 0 : readyPeers.some((p) => p.id === target));

  function addFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    setStaged((prev) => [...prev, ...Array.from(list)]);
  }

  function removeStaged(index: number) {
    setStaged((prev) => prev.filter((_, i) => i !== index));
  }

  function send() {
    if (!canSend) return;
    onSend(staged, target);
    setStaged([]);
  }

  const sending = transfers.filter((t) => t.direction === "send");
  const receiving = transfers.filter((t) => t.direction === "receive");
  const totalStaged = staged.reduce((sum, f) => sum + f.size, 0);

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <section className="card rounded-2xl p-5">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            addFiles(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
            dragging
              ? "border-brand-400 bg-brand-500/10"
              : "border-white/15 hover:border-white/25 hover:bg-white/[0.02]"
          }`}
        >
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-500/15 text-brand-300">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <path d="M17 8 12 3 7 8" />
              <path d="M12 3v12" />
            </svg>
          </span>
          <p className="mt-3 text-sm font-medium text-zinc-200">
            Drop files here or <span className="text-brand-300">browse</span>
          </p>
          <p className="mt-1 text-xs text-zinc-500">Any type, any size — sent directly</p>
          <input
            ref={inputRef}
            type="file"
            multiple
            hidden
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>

        {/* Staged files */}
        {staged.length > 0 && (
          <div className="mt-4 space-y-2">
            <ul className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
              {staged.map((f, i) => (
                <li
                  key={`${f.name}-${i}`}
                  className="flex items-center gap-2 rounded-lg bg-white/[0.04] px-3 py-2"
                >
                  <span className="truncate text-sm text-zinc-200">{f.name}</span>
                  <span className="ml-auto shrink-0 text-xs text-zinc-500">
                    {formatBytes(f.size)}
                  </span>
                  <button
                    onClick={() => removeStaged(i)}
                    className="shrink-0 text-zinc-500 transition-colors hover:text-rose-400"
                    aria-label={`Remove ${f.name}`}
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>

            {/* Target + send */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <select
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="h-10 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-zinc-200 focus:border-brand-400/50 focus:outline-none"
              >
                <option value="all">Everyone ({readyPeers.length})</option>
                {readyPeers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <Button onClick={send} disabled={!canSend} className="flex-1">
                Send {staged.length} file{staged.length > 1 ? "s" : ""} · {formatBytes(totalStaged)}
              </Button>
              <Button variant="ghost" onClick={() => setStaged([])}>
                Clear
              </Button>
            </div>
            {!canSend && readyPeers.length === 0 && (
              <p className="text-center text-xs text-amber-400/80">
                Waiting for someone to connect before you can send.
              </p>
            )}
          </div>
        )}
      </section>

      {/* Inbox */}
      <TransferList title="Received" emptyHint="Files others send you will appear here." items={receiving} />

      {/* Outgoing */}
      <TransferList title="Sent" emptyHint="Files you send will show progress here." items={sending} />
    </div>
  );
}

function TransferList({
  title,
  emptyHint,
  items,
}: {
  title: string;
  emptyHint: string;
  items: Transfer[];
}) {
  return (
    <section className="card rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">{title}</h2>
        {items.length > 0 && (
          <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-xs text-zinc-300">
            {items.length}
          </span>
        )}
      </div>
      {items.length === 0 ? (
        <p className="mt-3 rounded-xl border border-dashed border-white/10 px-3 py-5 text-center text-xs text-zinc-500">
          {emptyHint}
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {items.map((t) => (
            <TransferRow key={t.id} t={t} />
          ))}
        </ul>
      )}
    </section>
  );
}
