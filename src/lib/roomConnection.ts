import type {
  ConnectionStatus,
  PeerInfo,
  RoomState,
  SendTarget,
  Transfer,
} from "./types";
import { uid } from "./utils";

const CHUNK_SIZE = 16 * 1024; // 16 KB — safe RTCDataChannel message size
const HIGH_WATER = 1 * 1024 * 1024; // pause sending above 1 MB buffered
const LOW_WATER = 256 * 1024; // resume once buffer drains below 256 KB

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

type FileMeta = { id: string; name: string; size: number; mime: string };

type Peer = {
  id: string;
  name: string;
  pc: RTCPeerConnection;
  channel?: RTCDataChannel;
  ready: boolean;
  // outbound queue (one file in flight at a time per peer, ordered channel)
  queue: { file: File; transferId: string }[];
  sending: boolean;
  // inbound assembly (one file at a time per peer)
  incoming?: { meta: FileMeta; chunks: ArrayBuffer[]; received: number };
};

/**
 * Manages a peer's connection to a room: the signaling WebSocket plus one
 * RTCPeerConnection per other participant (a full mesh). File data flows only
 * over the data channels — never through the signaling server.
 *
 * State changes are pushed to `onChange` as immutable snapshots so React can
 * render via setState.
 */
export class RoomConnection {
  private ws: WebSocket | null = null;
  private peers = new Map<string, Peer>();
  private transfers = new Map<string, Transfer>();
  private status: ConnectionStatus = "connecting";
  private hostId = "";
  private removed = false;
  private flushScheduled = false;

  constructor(
    readonly roomId: string,
    readonly selfId: string,
    private selfName: string,
    private onChange: (state: RoomState) => void,
  ) {}

  // ---- lifecycle ----------------------------------------------------------

  connect() {
    const proto = location.protocol === "https:" ? "wss" : "ws";
    const params = new URLSearchParams({
      room: this.roomId,
      peerId: this.selfId,
      name: this.selfName,
    });
    const ws = new WebSocket(`${proto}://${location.host}/api/signal?${params}`);
    this.ws = ws;

    ws.onopen = () => this.setStatus("connected");
    ws.onclose = () => this.setStatus("closed");
    ws.onerror = () => this.setStatus("error");
    ws.onmessage = (ev) => this.handleSignal(JSON.parse(ev.data));
  }

  close() {
    for (const peer of this.peers.values()) peer.pc.close();
    this.peers.clear();
    for (const t of this.transfers.values()) if (t.url) URL.revokeObjectURL(t.url);
    this.ws?.close();
  }

  rename(name: string) {
    this.selfName = name;
    this.signalSend({ type: "rename", name });
    this.emit();
  }

  /** Host-only: ask the server to remove a peer from the room. */
  removePeer(id: string) {
    this.signalSend({ type: "remove-peer", id });
  }

  // ---- signaling ----------------------------------------------------------

  private signalSend(payload: unknown) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(payload));
  }

  private relay(to: string, data: unknown) {
    this.signalSend({ type: "signal", to, data });
  }

  private async handleSignal(msg: any) {
    switch (msg.type) {
      case "welcome": {
        this.hostId = msg.hostId;
        // Connect to everyone already in the room. Deterministic initiator rule
        // (lower id offers) avoids both sides offering at once ("glare").
        for (const p of msg.peers as { id: string; name: string }[]) {
          this.createPeer(p.id, p.name, this.selfId < p.id);
        }
        this.emit();
        break;
      }
      case "host-changed": {
        this.hostId = msg.hostId;
        this.emit();
        break;
      }
      case "removed": {
        this.removed = true;
        this.close();
        this.emit();
        break;
      }
      case "peer-joined": {
        this.createPeer(msg.peer.id, msg.peer.name, this.selfId < msg.peer.id);
        this.emit();
        break;
      }
      case "peer-left": {
        const peer = this.peers.get(msg.id);
        if (peer) {
          peer.pc.close();
          this.peers.delete(msg.id);
          this.emit();
        }
        break;
      }
      case "peer-renamed": {
        const peer = this.peers.get(msg.id);
        if (peer) {
          peer.name = msg.name;
          this.emit();
        }
        break;
      }
      case "signal": {
        await this.handlePeerSignal(msg.from, msg.data);
        break;
      }
    }
  }

  private async handlePeerSignal(from: string, data: any) {
    const peer = this.peers.get(from);
    if (!peer) return;
    try {
      if (data.sdp) {
        await peer.pc.setRemoteDescription(data.sdp);
        if (data.sdp.type === "offer") {
          const answer = await peer.pc.createAnswer();
          await peer.pc.setLocalDescription(answer);
          this.relay(from, { sdp: peer.pc.localDescription });
        }
      } else if (data.candidate) {
        await peer.pc.addIceCandidate(data.candidate);
      }
    } catch (err) {
      console.error("signal error", err);
    }
  }

  // ---- peer / data channel ------------------------------------------------

  private createPeer(id: string, name: string, initiator: boolean): Peer {
    const existing = this.peers.get(id);
    if (existing) return existing;

    const pc = new RTCPeerConnection(RTC_CONFIG);
    const peer: Peer = { id, name, pc, ready: false, queue: [], sending: false };
    this.peers.set(id, peer);

    pc.onicecandidate = (e) => {
      if (e.candidate) this.relay(id, { candidate: e.candidate });
    };
    pc.onconnectionstatechange = () => {
      if (["failed", "disconnected", "closed"].includes(pc.connectionState)) {
        peer.ready = false;
        this.emit();
      }
    };

    if (initiator) {
      const channel = pc.createDataChannel("files");
      this.setupChannel(peer, channel);
      pc.createOffer()
        .then((offer) => pc.setLocalDescription(offer))
        .then(() => this.relay(id, { sdp: pc.localDescription }))
        .catch((err) => console.error("offer error", err));
    } else {
      pc.ondatachannel = (e) => this.setupChannel(peer, e.channel);
    }

    return peer;
  }

  private setupChannel(peer: Peer, channel: RTCDataChannel) {
    channel.binaryType = "arraybuffer";
    channel.bufferedAmountLowThreshold = LOW_WATER;
    peer.channel = channel;

    channel.onopen = () => {
      peer.ready = true;
      this.emit();
      void this.processQueue(peer);
    };
    channel.onclose = () => {
      peer.ready = false;
      this.emit();
    };
    channel.onmessage = (ev) => this.handleData(peer, ev.data);
  }

  private handleData(peer: Peer, data: string | ArrayBuffer) {
    if (typeof data === "string") {
      const msg = JSON.parse(data);
      if (msg.t === "meta") {
        const meta: FileMeta = msg;
        peer.incoming = { meta, chunks: [], received: 0 };
        this.upsertTransfer({
          id: meta.id,
          name: meta.name,
          size: meta.size,
          mime: meta.mime,
          transferred: 0,
          direction: "receive",
          peerId: peer.id,
          peerName: peer.name,
          status: "active",
          startedAt: Date.now(),
        });
        this.emit();
      } else if (msg.t === "end" && peer.incoming) {
        const { meta, chunks } = peer.incoming;
        const blob = new Blob(chunks, { type: meta.mime || "application/octet-stream" });
        const url = URL.createObjectURL(blob);
        this.patchTransfer(meta.id, { status: "done", transferred: meta.size, url });
        peer.incoming = undefined;
        this.emit();
      }
    } else {
      if (!peer.incoming) return;
      peer.incoming.chunks.push(data);
      peer.incoming.received += data.byteLength;
      this.patchTransfer(peer.incoming.meta.id, { transferred: peer.incoming.received });
      this.scheduleFlush();
    }
  }

  // ---- sending ------------------------------------------------------------

  sendFiles(files: File[], target: SendTarget) {
    const targets =
      target === "all"
        ? [...this.peers.values()]
        : [this.peers.get(target)].filter(Boolean as unknown as (p?: Peer) => p is Peer);

    for (const peer of targets) {
      for (const file of files) {
        const transferId = uid();
        this.upsertTransfer({
          id: transferId,
          name: file.name,
          size: file.size,
          mime: file.type,
          transferred: 0,
          direction: "send",
          peerId: peer.id,
          peerName: peer.name,
          status: "pending",
          startedAt: Date.now(),
        });
        peer.queue.push({ file, transferId });
      }
      void this.processQueue(peer);
    }
    this.emit();
  }

  private async processQueue(peer: Peer) {
    if (peer.sending) return;
    const channel = peer.channel;
    if (!channel || channel.readyState !== "open") return;

    peer.sending = true;
    try {
      while (peer.queue.length) {
        const next = peer.queue.shift()!;
        await this.sendOneFile(peer, channel, next.file, next.transferId);
      }
    } finally {
      peer.sending = false;
    }
  }

  private async sendOneFile(peer: Peer, channel: RTCDataChannel, file: File, transferId: string) {
    this.patchTransfer(transferId, { status: "active" });
    this.emit();

    const meta: FileMeta = { id: transferId, name: file.name, size: file.size, mime: file.type };
    channel.send(JSON.stringify({ t: "meta", ...meta }));

    let offset = 0;
    try {
      while (offset < file.size) {
        if (channel.bufferedAmount > HIGH_WATER) {
          await this.waitForDrain(channel);
        }
        const slice = file.slice(offset, offset + CHUNK_SIZE);
        const buffer = await slice.arrayBuffer();
        channel.send(buffer);
        offset += buffer.byteLength;
        this.patchTransfer(transferId, { transferred: offset });
        this.scheduleFlush();
      }
      channel.send(JSON.stringify({ t: "end", id: transferId }));
      this.patchTransfer(transferId, { status: "done", transferred: file.size });
    } catch (err) {
      console.error("send error", err);
      this.patchTransfer(transferId, { status: "error" });
    }
    this.emit();
  }

  private waitForDrain(channel: RTCDataChannel): Promise<void> {
    return new Promise((resolve) => {
      const handler = () => {
        channel.removeEventListener("bufferedamountlow", handler);
        resolve();
      };
      channel.addEventListener("bufferedamountlow", handler);
    });
  }

  // ---- transfer state -----------------------------------------------------

  private upsertTransfer(t: Transfer) {
    this.transfers.set(t.id, t);
  }

  private patchTransfer(id: string, patch: Partial<Transfer>) {
    const t = this.transfers.get(id);
    if (t) this.transfers.set(id, { ...t, ...patch });
  }

  // ---- snapshot / emit ----------------------------------------------------

  private setStatus(status: ConnectionStatus) {
    this.status = status;
    this.emit();
  }

  private snapshot(): RoomState {
    const peers: PeerInfo[] = [...this.peers.values()].map((p) => ({
      id: p.id,
      name: p.name,
      ready: p.ready,
    }));
    const transfers = [...this.transfers.values()].sort((a, b) => b.startedAt - a.startedAt);
    return {
      status: this.status,
      selfId: this.selfId,
      selfName: this.selfName,
      roomId: this.roomId,
      hostId: this.hostId,
      removed: this.removed,
      peers,
      transfers,
    };
  }

  /** Immediate emit for structural changes (join/leave, status, new transfer). */
  private emit() {
    this.onChange(this.snapshot());
  }

  /** Throttled emit for high-frequency progress updates during a transfer. */
  private scheduleFlush() {
    if (this.flushScheduled) return;
    this.flushScheduled = true;
    setTimeout(() => {
      this.flushScheduled = false;
      this.onChange(this.snapshot());
    }, 60);
  }
}
