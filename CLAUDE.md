# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install        # install deps
npm run dev        # dev server (Next + WebSocket signaling) on http://localhost:3000
npm run build      # production build (next build)
npm start          # run the production build (custom server via tsx)
npx tsc --noEmit   # type-check
```

There is no test runner or linter wired up yet. The custom server is run with `tsx`
(not `next dev`/`next start`) because the WebSocket signaling endpoint lives in the
same process — see `server.ts`.

## Stack

Next.js 15 (App Router) + React 19 + TypeScript, Tailwind CSS v4 (configured via
`@tailwindcss/postcss`; theme tokens live in the `@theme` block of
`src/app/globals.css`, not a `tailwind.config`), `ws` for signaling, `qrcode` for
the room QR. Path alias `@/*` → `src/*`.

## Architecture

The whole app is one Next.js project with a **custom server** (`server.ts`, run by
`tsx`) that does two jobs on a single port:
1. serves the Next app, and
2. hosts the WebSocket **signaling** endpoint at `/api/signal`. Non-signal upgrades
   (e.g. Next HMR) are handed back to Next via `app.getUpgradeHandler()` — which must
   be called *after* `app.prepare()`.

Data flow — keep this invariant intact: **the server only relays the WebRTC handshake
(SDP + ICE) and join/leave events; file bytes never pass through it.** Rooms are an
in-memory `Map` keyed by room id; a room is deleted when its last peer disconnects.

Client side, the transfer engine is `src/lib/roomConnection.ts` (`RoomConnection`): it
opens the signaling socket and maintains a **full mesh** of `RTCPeerConnection`s — one
per other participant. Glare is avoided with a deterministic initiator rule (the lower
`selfId` creates the offer). Files are sent over an ordered `RTCDataChannel` as a JSON
`meta` message, then 16 KB binary chunks (with `bufferedAmount` backpressure), then an
`end` message; the receiver reassembles a `Blob` and exposes an object URL for
download. Encryption is WebRTC's built-in DTLS — there is no separate crypto layer.

`RoomConnection` pushes immutable `RoomState` snapshots to a callback; `useRoom`
(`src/lib/useRoom.ts`) adapts that to React state. UI is in `src/components/` — landing
in `Landing.tsx`, room screen under `src/components/room/` (`RoomView` gates on a
display name → `RoomWorkspace` runs the hook → `SharePanel` + `TransferPanel`).

Known limits (note before extending): no TURN server, so peers behind symmetric NAT
may fail to connect; sends to one peer are sequential (parallelism is across peers);
the signaling `ws` server is single-process, so horizontal scaling needs a shared
room registry. `README.md` remains the product spec / anti-requirements.

## What the product is

**dropzero** is a room-based peer-to-peer file sharing app. The defining constraints
(from `README.md`) shape every implementation decision:

- **No central file storage.** File contents must never be uploaded to or stored on a
  server. The sender reads files locally; the receiver writes them locally. Transfers
  go device-to-device.
- **No user accounts, no permanent identity.** No login, no contact lists, no friend
  systems, no global presence. Identity exists only within an active room.
- **Temporary rooms are the only collaboration primitive.** A room has a unique id, a
  QR code, and a share link. It is removed when all participants leave, when it reaches
  its expiration time, or after a configured inactivity period. Expired rooms cannot be
  reused.
- **Encrypted transfers.** File data is encrypted before transfer; only intended
  recipients can decrypt it.

The README's "What it is not" and "What users should expect / should not expect"
sections are normative — treat them as anti-requirements. Do not add cloud backups,
server-side file recovery, persistent rooms, permanent online status, or any
account/contact features.

## Architectural implications to keep in mind

These follow from the spec and will matter once implementation starts:

- A signaling/coordination layer is needed to bootstrap rooms (create room, exchange
  connection info, track who is in the room) **without** ever handling file bytes.
  Keep file payloads strictly off any server path.
- Direct peer connections require NAT traversal; all participants must be online and
  reachable for a transfer to occur (the spec states this explicitly).
- Required transfer capabilities: any file type, large files, single + multiple +
  parallel transfers, real-time progress, and interruption/resume.
- Room lifecycle (expiration, inactivity timeout, participant join/leave events) is a
  first-class concern, not an afterthought.
- Presence is room-scoped only: who joined, who is currently connected, who has left.
  There is no presence concept outside an active room.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
