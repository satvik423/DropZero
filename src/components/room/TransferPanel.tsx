"use client";

import { useEffect, useRef, useState } from "react";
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
    <div className="flex flex-col gap-5 lg:h-full">
      {/* Drop zone */}
      <section className="card flex flex-col rounded-xl p-5 lg:min-h-0 lg:flex-1">
        {staged.length === 0 ? (
          <DropZone
            square={false}
            dragging={dragging}
            setDragging={setDragging}
            addFiles={addFiles}
            inputRef={inputRef}
          />
        ) : (
          <>
            {/* Square drop panel beside the staged file list (stacks on mobile) */}
            <div className="flex flex-col gap-3 lg:min-h-0 lg:flex-1 lg:flex-row lg:gap-4">
              <DropZone
                square
                dragging={dragging}
                setDragging={setDragging}
                addFiles={addFiles}
                inputRef={inputRef}
              />
              <ul className="max-h-48 space-y-1.5 overflow-y-auto pr-1 lg:max-h-none lg:min-h-0 lg:flex-1">
                {staged.map((f, i) => (
                  <li
                    key={`${f.name}-${i}`}
                    className="flex items-center gap-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800 px-3 py-2"
                  >
                    <span className="min-w-0 flex-1 truncate text-sm text-neutral-800 dark:text-neutral-200">{f.name}</span>
                    <span className="shrink-0 font-mono text-xs text-neutral-400 dark:text-neutral-500">
                      {formatBytes(f.size)}
                    </span>
                    <button
                      onClick={() => removeStaged(i)}
                      className="shrink-0 text-neutral-400 dark:text-neutral-500 transition-colors hover:text-red-600"
                      aria-label={`Remove ${f.name}`}
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                        <path d="M18 6 6 18M6 6l12 12" />
                      </svg>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Target + send */}
            <div className="mt-4 flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">
              <TargetSelect target={target} setTarget={setTarget} readyPeers={readyPeers} />
              <Button onClick={send} disabled={!canSend} className="flex-1 uppercase">
                Send {staged.length} file{staged.length > 1 ? "s" : ""} · {formatBytes(totalStaged)}
              </Button>
              <Button variant="ghost" onClick={() => setStaged([])}>
                Clear
              </Button>
            </div>
            {!canSend && readyPeers.length === 0 && (
              <p className="mt-2 shrink-0 text-center text-xs text-amber-600 dark:text-amber-400">
                Waiting for someone to connect before you can send.
              </p>
            )}
          </>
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
    <section className="card flex flex-col rounded-xl p-5 lg:min-h-0 lg:flex-1">
      <div className="flex shrink-0 items-center justify-between">
        <h2 className="label text-neutral-950 dark:text-neutral-50">{title}</h2>
        {items.length > 0 && (
          <span className="rounded-full bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 text-xs font-medium text-neutral-600 dark:text-neutral-300">
            {items.length}
          </span>
        )}
      </div>
      {items.length === 0 ? (
        <p className="mt-3 rounded-lg border border-dashed border-neutral-200 dark:border-neutral-800 px-3 py-5 text-center text-xs text-neutral-400 dark:text-neutral-500">
          {emptyHint}
        </p>
      ) : (
        <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1 lg:max-h-none lg:min-h-0 lg:flex-1">
          {items.map((t) => (
            <TransferRow key={t.id} t={t} />
          ))}
        </ul>
      )}
    </section>
  );
}

/** Custom "send to" picker — presents Everyone + each peer with avatar & status,
 *  which a native <select> can't render. Opens upward to stay inside the card. */
function TargetSelect({
  target,
  setTarget,
  readyPeers,
}: {
  target: SendTarget;
  setTarget: (t: SendTarget) => void;
  readyPeers: PeerInfo[];
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selectedPeer = target === "all" ? null : readyPeers.find((p) => p.id === target);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  function choose(t: SendTarget) {
    setTarget(t);
    setOpen(false);
  }

  return (
    <div ref={ref} className="relative w-full sm:w-52">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 w-full items-center gap-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 pl-2 pr-2.5 text-sm text-neutral-800 dark:text-neutral-200 transition-colors hover:border-neutral-400 dark:hover:border-neutral-600 focus:border-neutral-900 dark:focus:border-neutral-100 focus:outline-none"
      >
        {selectedPeer ? <Avatar name={selectedPeer.name} /> : <GroupGlyph />}
        <span className="min-w-0 flex-1 truncate text-left">
          {selectedPeer ? selectedPeer.name : "Everyone"}
        </span>
        {!selectedPeer && (
          <span className="shrink-0 rounded-full bg-neutral-100 dark:bg-neutral-800 px-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
            {readyPeers.length}
          </span>
        )}
        <svg
          viewBox="0 0 24 24"
          className={`h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <ul className="absolute bottom-full left-0 z-20 mb-1.5 max-h-44 w-full overflow-y-auto rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-1 shadow-lg">
          <TargetOption active={target === "all"} onClick={() => choose("all")}>
            <GroupGlyph />
            <span className="min-w-0 flex-1 truncate">Everyone</span>
            <span className="shrink-0 text-xs text-neutral-400 dark:text-neutral-500">{readyPeers.length}</span>
          </TargetOption>
          {readyPeers.map((p) => (
            <TargetOption key={p.id} active={target === p.id} onClick={() => choose(p.id)}>
              <Avatar name={p.name} />
              <span className="min-w-0 flex-1 truncate">{p.name}</span>
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" title="Connected" />
            </TargetOption>
          ))}
        </ul>
      )}
    </div>
  );
}

function TargetOption({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors ${
          active ? "bg-neutral-100 dark:bg-neutral-800 text-neutral-950 dark:text-neutral-50" : "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800"
        }`}
      >
        {children}
      </button>
    </li>
  );
}

function Avatar({ name }: { name: string }) {
  return (
    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-neutral-950 dark:bg-neutral-100 text-[10px] font-semibold text-white dark:text-neutral-950">
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

function GroupGlyph() {
  return (
    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    </span>
  );
}

function DropZone({
  square,
  dragging,
  setDragging,
  addFiles,
  inputRef,
}: {
  square: boolean;
  dragging: boolean;
  setDragging: (v: boolean) => void;
  addFiles: (list: FileList | null) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}) {
  return (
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
      className={`flex min-h-0 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed text-center transition-colors ${
        square
          ? "min-h-36 w-full shrink-0 px-6 py-6 lg:aspect-square lg:h-full lg:w-auto lg:px-3 lg:py-3"
          : "min-h-44 flex-1 px-6 py-6 lg:min-h-0"
      } ${
        dragging
          ? "border-neutral-900 bg-neutral-50 dark:border-neutral-100 dark:bg-neutral-800"
          : "border-neutral-300 hover:border-neutral-400 hover:bg-neutral-50 dark:border-neutral-700 dark:hover:border-neutral-600 dark:hover:bg-neutral-800"
      }`}
    >
      <span
        className={`grid place-items-center rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 ${
          square ? "h-12 w-12 lg:h-9 lg:w-9" : "h-12 w-12"
        }`}
      >
        <svg viewBox="0 0 24 24" className={square ? "h-6 w-6 lg:h-5 lg:w-5" : "h-6 w-6"} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <path d="M17 8 12 3 7 8" />
          <path d="M12 3v12" />
        </svg>
      </span>
      <p className={`font-medium text-neutral-900 dark:text-neutral-100 ${square ? "mt-3 text-sm lg:mt-1.5 lg:text-xs lg:leading-tight" : "mt-3 text-sm"}`}>
        Drop files here or <span className="underline underline-offset-2">browse</span>
      </p>
      <p className={`label mt-1.5 normal-case tracking-normal text-neutral-400 dark:text-neutral-500 ${square ? "lg:hidden" : ""}`}>
        Any type, any size — sent directly
      </p>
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
  );
}
