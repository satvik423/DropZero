export type PeerInfo = {
  id: string;
  name: string;
  /** true once the RTCDataChannel to this peer is open */
  ready: boolean;
};

export type TransferDirection = "send" | "receive";

export type TransferStatus = "pending" | "active" | "done" | "error";

export type Transfer = {
  id: string;
  name: string;
  size: number;
  mime: string;
  transferred: number;
  direction: TransferDirection;
  peerId: string;
  peerName: string;
  status: TransferStatus;
  startedAt: number;
  /** object URL for a fully received file, ready to download */
  url?: string;
};

export type ConnectionStatus = "connecting" | "connected" | "closed" | "error";

export type RoomState = {
  status: ConnectionStatus;
  selfId: string;
  selfName: string;
  roomId: string;
  /** id of the room host (the only peer allowed to remove others) */
  hostId: string;
  /** true once this peer has been removed from the room by the host */
  removed: boolean;
  peers: PeerInfo[];
  transfers: Transfer[];
};

/** Target for an outgoing send: a specific peer id, or every connected peer. */
export type SendTarget = "all" | string;
