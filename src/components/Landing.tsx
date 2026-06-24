"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "./ui/Button";
import { Logo } from "./ui/Logo";
import { ThemeToggle } from "./ui/ThemeToggle";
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
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-5 lg:h-screen lg:overflow-hidden">
      <header className="flex shrink-0 items-center justify-between border-b border-neutral-200 dark:border-neutral-800 py-4">
        <Logo />
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <a
            href="https://github.com/satvik423/DropZero"
            target="_blank"
            rel="noreferrer"
            className="label transition-colors hover:text-neutral-950 dark:hover:text-neutral-100"
          >
            Open source
          </a>
        </div>
      </header>

      <main className="bg-dots flex min-h-0 flex-1 flex-col items-center justify-center py-6 text-center">
        <span className="label mb-5 inline-flex items-center gap-2 rounded-full border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3.5 py-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Peer-to-peer · nothing touches a server
        </span>

        <h1 className="max-w-3xl text-balance text-4xl font-extrabold uppercase leading-[0.95] tracking-tight text-neutral-950 dark:text-neutral-50 sm:text-6xl">
          Send files
          <br />
          directly.
        </h1>

        <p className="mt-5 max-w-xl text-pretty text-sm leading-relaxed text-neutral-500 dark:text-neutral-400 sm:text-base">
          dropzero connects two browsers and streams your files straight between
          them through a temporary room. No uploads, no accounts, no trace left
          behind.
        </p>

        <div className="mt-7 flex w-full max-w-md flex-col items-center gap-3">
          <Button size="lg" className="w-full uppercase sm:w-auto sm:px-12" onClick={createRoom}>
            Create a room
          </Button>

          <div className="label flex w-full items-center gap-3 text-neutral-400 dark:text-neutral-500">
            <span className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
            or join one
            <span className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
          </div>

          <form onSubmit={joinRoom} className="flex w-full gap-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter room code"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="h-12 flex-1 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-4 font-mono text-sm text-neutral-900 dark:text-neutral-100 placeholder:font-sans placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-neutral-900 dark:focus:border-neutral-100 focus:outline-none focus:ring-2 focus:ring-neutral-900/15"
            />
            <Button type="submit" variant="secondary" size="lg" disabled={!code.trim()}>
              Join
            </Button>
          </form>
        </div>

        <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {FEATURES.map((f) => (
            <li key={f} className="label inline-flex items-center gap-1.5 text-neutral-600 dark:text-neutral-300">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-neutral-950 dark:text-neutral-50" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M20 6 9 17l-5-5" />
              </svg>
              {f}
            </li>
          ))}
        </ul>
      </main>

      <section className="grid shrink-0 border-y border-neutral-200 dark:border-neutral-800 sm:grid-cols-3">
        {STEPS.map((step, i) => (
          <div
            key={step.n}
            className={`p-5 ${i < STEPS.length - 1 ? "border-b border-neutral-200 dark:border-neutral-800 sm:border-b-0 sm:border-r" : ""}`}
          >
            <div className="font-mono text-xl font-bold text-neutral-300 dark:text-neutral-600">{step.n}</div>
            <h3 className="mt-2.5 text-sm font-bold uppercase tracking-wide text-neutral-950 dark:text-neutral-50">
              {step.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">{step.body}</p>
          </div>
        ))}
      </section>

      <footer className="label shrink-0 py-4 text-center normal-case tracking-normal text-neutral-400 dark:text-neutral-500">
        Rooms are temporary and disappear when everyone leaves. Files are never
        stored on any server.
      </footer>
    </div>
  );
}
