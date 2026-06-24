"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { NameGate } from "./NameGate";
import { RoomWorkspace } from "./RoomWorkspace";

const NAME_KEY = "dropzero:name";

export function RoomView({ roomId }: { roomId: string }) {
  const [name, setName] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setName(localStorage.getItem(NAME_KEY));
    setHydrated(true);
  }, []);

  function chooseName(next: string) {
    localStorage.setItem(NAME_KEY, next);
    setName(next);
  }

  if (!roomId) {
    return (
      <div className="grid min-h-screen place-items-center px-5 text-center">
        <div>
          <p className="text-zinc-300">That room link looks invalid.</p>
          <Link href="/" className="mt-3 inline-block text-brand-400 hover:underline">
            Go home
          </Link>
        </div>
      </div>
    );
  }

  if (!hydrated) return null;
  if (!name) return <NameGate onSubmit={chooseName} />;

  return <RoomWorkspace roomId={roomId} name={name} />;
}
