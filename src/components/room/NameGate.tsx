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
      <div className="card w-full max-w-sm rounded-xl p-8">
        <div className="mb-7 flex justify-center">
          <Logo />
        </div>
        <h1 className="text-center text-xl font-bold uppercase tracking-tight text-neutral-950">
          Choose a display name
        </h1>
        <p className="mt-2 text-center text-sm text-neutral-500">
          Others in the room will see this. It lasts only for this session.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            className="h-12 w-full rounded-lg border border-neutral-300 bg-white px-4 text-center text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900/15"
          />
          <Button type="submit" size="lg" className="w-full uppercase" disabled={!name.trim()}>
            Enter room
          </Button>
        </form>
      </div>
    </div>
  );
}
