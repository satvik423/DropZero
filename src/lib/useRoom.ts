"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RoomConnection } from "./roomConnection";
import type { RoomState, SendTarget } from "./types";
import { uid } from "./utils";

export function useRoom(roomId: string, name: string) {
  const connRef = useRef<RoomConnection | null>(null);
  const [state, setState] = useState<RoomState>(() => ({
    status: "connecting",
    selfId: "",
    selfName: name,
    roomId,
    hostId: "",
    removed: false,
    peers: [],
    transfers: [],
  }));

  useEffect(() => {
    const selfId = uid();
    const conn = new RoomConnection(roomId, selfId, name, setState);
    connRef.current = conn;
    conn.connect();
    return () => {
      conn.close();
      connRef.current = null;
    };
    // Re-create the connection only when the room changes; name changes are
    // pushed through `rename` below without tearing down the mesh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  const sendFiles = useCallback((files: File[], target: SendTarget) => {
    connRef.current?.sendFiles(files, target);
  }, []);

  const rename = useCallback((next: string) => {
    connRef.current?.rename(next);
  }, []);

  const removePeer = useCallback((id: string) => {
    connRef.current?.removePeer(id);
  }, []);

  return { ...state, sendFiles, rename, removePeer };
}
