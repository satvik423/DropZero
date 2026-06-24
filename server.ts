import { createServer } from "node:http";
import { parse } from "node:url";
import next from "next";
import { WebSocketServer, type WebSocket } from "ws";

/**
 * dropzero signaling server.
 *
 * This is the ONLY server-side component and it deliberately never sees file
 * bytes. It does three things:
 *   1. groups WebSocket clients into rooms,
 *   2. relays WebRTC handshake messages (SDP offers/answers + ICE candidates)
 *      between peers in the same room,
 *   3. announces join/leave so peers can build a mesh.
 *
 * Actual file transfer happens browser-to-browser over encrypted RTCDataChannels
 * (DTLS), so nothing private ever transits this process. A room exists only while
 * at least one peer is connected; when the last peer leaves, the room is dropped.
 */

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOST || "0.0.0.0";
const port = Number(process.env.PORT) || 3000;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

const SIGNAL_PATH = "/api/signal";

type Client = { id: string; name: string; ws: WebSocket; roomId: string };
const rooms = new Map<string, Map<string, Client>>();

function send(ws: WebSocket, payload: unknown) {
  if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(payload));
}

function broadcast(room: Map<string, Client>, payload: unknown, exceptId?: string) {
  for (const c of room.values()) {
    if (c.id !== exceptId) send(c.ws, payload);
  }
}

app.prepare().then(() => {
  const upgradeHandle = app.getUpgradeHandler();

  const server = createServer((req, res) => {
    handle(req, res, parse(req.url || "/", true));
  });

  const wss = new WebSocketServer({ noServer: true });

  server.on("upgrade", (req, socket, head) => {
    const { pathname, query } = parse(req.url || "/", true);
    if (pathname === SIGNAL_PATH) {
      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit("connection", ws, req, query);
      });
    } else {
      // Hand everything else (e.g. Next.js HMR socket) back to Next.
      upgradeHandle(req, socket, head);
    }
  });

  wss.on("connection", (ws: WebSocket, _req: unknown, query: Record<string, string>) => {
    const roomId = String(query.room || "").trim();
    const id = String(query.peerId || "").trim();
    const name = (String(query.name || "").trim() || "Guest").slice(0, 40);

    if (!roomId || !id) {
      ws.close(1008, "missing room or peerId");
      return;
    }

    let room = rooms.get(roomId);
    if (!room) {
      room = new Map();
      rooms.set(roomId, room);
    }

    // Tell the newcomer who is already here, then announce them to the rest.
    send(ws, {
      type: "welcome",
      selfId: id,
      peers: [...room.values()].map((c) => ({ id: c.id, name: c.name })),
    });
    broadcast(room, { type: "peer-joined", peer: { id, name } });

    const client: Client = { id, name, ws, roomId };
    room.set(id, client);

    ws.on("message", (raw) => {
      let msg: { type?: string; to?: string; data?: unknown; name?: string };
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }
      if (!room) return;

      if (msg.type === "signal" && msg.to) {
        const target = room.get(msg.to);
        if (target) send(target.ws, { type: "signal", from: id, data: msg.data });
      } else if (msg.type === "rename" && typeof msg.name === "string") {
        client.name = msg.name.trim().slice(0, 40) || client.name;
        broadcast(room, { type: "peer-renamed", id, name: client.name }, id);
      }
    });

    ws.on("close", () => {
      const r = rooms.get(roomId);
      if (!r) return;
      r.delete(id);
      broadcast(r, { type: "peer-left", id });
      if (r.size === 0) rooms.delete(roomId); // room expires once empty
    });
  });

  server.listen(port, hostname, () => {
    console.log(`> dropzero ready on http://localhost:${port}`);
  });
});
