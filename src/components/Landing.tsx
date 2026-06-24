"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "./ui/Button";
import { Logo } from "./ui/Logo";
import { genRoomCode } from "@/lib/utils";

const STEPS = [
  {
    n: "01",
    title: "Create a room",
    body: "Spin up a temporary room in one click. You get a share link and a QR code instantly.",
  },
  {
    n: "02",
    title: "Scan or join",
    body: "Send the link or let people scan the code. Anyone with it can join — no account needed.",
  },
  {
    n: "03",
    title: "Send directly",
    body: "Drop files and they stream device-to-device, encrypted. Nothing is ever stored.",
  },
];

const FEATURES = ["No accounts", "Encrypted transfers", "No cloud storage", "Any file, any size"];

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
      <header className="flex items-center justify-between border-b border-neutral-200 py-5">
        <Logo />
        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          className="label transition-colors hover:text-neutral-950"
        >
          Open source
        </a>
      </header>

      <main className="bg-dots flex flex-1 flex-col items-center justify-center py-20 text-center">
        <span className="label mb-7 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 py-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Peer-to-peer · nothing touches a server
        </span>

        <h1 className="max-w-3xl text-balance text-5xl font-extrabold uppercase leading-[0.95] tracking-tight text-neutral-950 sm:text-7xl">
          Send files
          <br />
          directly.
        </h1>

        <p className="mt-7 max-w-xl text-pretty text-base leading-relaxed text-neutral-500 sm:text-lg">
          dropzero connects two browsers and streams your files straight between
          them through a temporary room. No uploads, no accounts, no trace left
          behind.
        </p>

        <div className="mt-10 flex w-full max-w-md flex-col items-center gap-4">
          <Button size="lg" className="w-full uppercase sm:w-auto sm:px-12" onClick={createRoom}>
            Create a room
          </Button>

          <div className="label flex w-full items-center gap-3 text-neutral-400">
            <span className="h-px flex-1 bg-neutral-200" />
            or join one
            <span className="h-px flex-1 bg-neutral-200" />
          </div>

          <form onSubmit={joinRoom} className="flex w-full gap-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter room code"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="h-12 flex-1 rounded-lg border border-neutral-300 bg-white px-4 font-mono text-sm text-neutral-900 placeholder:font-sans placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900/15"
            />
            <Button type="submit" variant="secondary" size="lg" disabled={!code.trim()}>
              Join
            </Button>
          </form>
        </div>

        <ul className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {FEATURES.map((f) => (
            <li key={f} className="label inline-flex items-center gap-1.5 text-neutral-600">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-neutral-950" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M20 6 9 17l-5-5" />
              </svg>
              {f}
            </li>
          ))}
        </ul>
      </main>

      <section className="grid border-y border-neutral-200 sm:grid-cols-3">
        {STEPS.map((step, i) => (
          <div
            key={step.n}
            className={`p-7 ${i < STEPS.length - 1 ? "border-b border-neutral-200 sm:border-b-0 sm:border-r" : ""}`}
          >
            <div className="font-mono text-2xl font-bold text-neutral-300">{step.n}</div>
            <h3 className="mt-4 text-sm font-bold uppercase tracking-wide text-neutral-950">
              {step.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-500">{step.body}</p>
          </div>
        ))}
      </section>

      <footer className="label py-6 text-center normal-case tracking-normal text-neutral-400">
        Rooms are temporary and disappear when everyone leaves. Files are never
        stored on any server.
      </footer>
    </div>
  );
}
