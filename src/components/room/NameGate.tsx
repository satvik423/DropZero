"use client";

import { useState } from "react";
import { Button } from "../ui/Button";
import { Logo } from "../ui/Logo";
import { randomName } from "@/lib/utils";

/**
 * Asks for a display name before connecting. The name is room-scoped identity
 * only — there are no accounts. Defaults to a random friendly name.
 */
export function NameGate({ onSubmit }: { onSubmit: (name: string) => void }) {
  const [name, setName] = useState(() => randomName());

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const clean = name.trim().slice(0, 40);
    if (clean) onSubmit(clean);
  }

  return (
    <div className="grid min-h-screen place-items-center px-5">
      <div className="card w-full max-w-sm rounded-2xl p-7">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <h1 className="text-center text-xl font-semibold text-white">
          Choose a display name
        </h1>
        <p className="mt-2 text-center text-sm text-zinc-400">
          Others in the room will see this. It lasts only for this session.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-center text-sm text-white placeholder:text-zinc-500 focus:border-brand-400/50 focus:outline-none focus:ring-2 focus:ring-brand-400/30"
          />
          <Button type="submit" size="lg" className="w-full" disabled={!name.trim()}>
            Enter room
          </Button>
        </form>
      </div>
    </div>
  );
}
