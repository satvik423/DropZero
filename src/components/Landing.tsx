"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "./ui/Button";
import { Logo } from "./ui/Logo";
import { genRoomCode } from "@/lib/utils";

const STEPS = [
  {
    title: "Create a room",
    body: "Spin up a temporary room in one click. You get a share link and a QR code instantly.",
  },
  {
    title: "Share QR or link",
    body: "Send the link or let people scan the code. Anyone with it can join — no account needed.",
  },
  {
    title: "Send directly",
    body: "Drop files and they stream device-to-device over an encrypted connection. Nothing is stored.",
  },
];

const FEATURES = [
  "No accounts",
  "Encrypted (DTLS) transfers",
  "No cloud storage",
  "Any file type & size",
];

export function Landing() {
  const router = useRouter();
  const [code, setCode] = useState("");

  function createRoom() {
    router.push(`/room/${genRoomCode()}`);
  }

  function joinRoom(e: React.FormEvent) {
    e.preventDefault();
    const clean = code.trim().replace(/[^a-z0-9]/gi, "").toLowerCase();
    if (clean) router.push(`/room/${clean}`);
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-5">
      <header className="flex items-center justify-between py-6">
        <Logo />
        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          className="text-sm text-zinc-400 transition-colors hover:text-white"
        >
          Open source
        </a>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center py-12 text-center">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Peer-to-peer · nothing touches a server
        </span>

        <h1 className="max-w-3xl text-balance text-4xl font-semibold leading-[1.1] tracking-tight text-white sm:text-6xl">
          Send files <span className="text-gradient">directly.</span>
          <br />
          Private by design.
        </h1>

        <p className="mt-6 max-w-xl text-pretty text-base text-zinc-400 sm:text-lg">
          dropzero connects two browsers and streams your files straight between
          them through a temporary room. No uploads, no accounts, no trace left
          behind.
        </p>

        <div className="mt-10 flex w-full max-w-md flex-col items-center gap-4">
          <Button size="lg" className="w-full sm:w-auto sm:px-10" onClick={createRoom}>
            Create a room
          </Button>

          <div className="flex w-full items-center gap-3 text-xs text-zinc-600">
            <span className="h-px flex-1 bg-white/10" />
            or join one
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <form onSubmit={joinRoom} className="flex w-full gap-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter room code"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="h-11 flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white placeholder:text-zinc-500 focus:border-brand-400/50 focus:outline-none focus:ring-2 focus:ring-brand-400/30"
            />
            <Button type="submit" variant="secondary" size="lg" disabled={!code.trim()}>
              Join
            </Button>
          </form>
        </div>

        <ul className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-zinc-500">
          {FEATURES.map((f) => (
            <li key={f} className="inline-flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" className="h-4 w-4 text-brand-400" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M20 6 9 17l-5-5" />
              </svg>
              {f}
            </li>
          ))}
        </ul>
      </main>

      <section className="grid gap-4 pb-16 sm:grid-cols-3">
        {STEPS.map((step, i) => (
          <div key={step.title} className="card rounded-2xl p-5 text-left">
            <div className="mb-3 grid h-8 w-8 place-items-center rounded-lg bg-brand-500/15 text-sm font-semibold text-brand-300">
              {i + 1}
            </div>
            <h3 className="text-base font-semibold text-white">{step.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{step.body}</p>
          </div>
        ))}
      </section>

      <footer className="border-t border-white/5 py-6 text-center text-xs text-zinc-600">
        Rooms are temporary and disappear when everyone leaves. Files are never
        stored on any server.
      </footer>
    </div>
  );
}
