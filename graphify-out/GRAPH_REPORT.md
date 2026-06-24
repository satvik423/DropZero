# Graph Report - .  (2026-06-24)

## Corpus Check
- Corpus is ~1,581 words - fits in a single context window. You may not need a graph.

## Summary
- 28 nodes · 37 edges · 6 communities (5 shown, 1 thin omitted)
- Extraction: 84% EXTRACTED · 16% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.78)
- Token cost: 0 input · 27,359 output

## Community Hubs (Navigation)
- [[_COMMUNITY_File Transfer & Connectivity|File Transfer & Connectivity]]
- [[_COMMUNITY_Rooms & Join Mechanism|Rooms & Join Mechanism]]
- [[_COMMUNITY_Privacy Constraints & Signaling|Privacy Constraints & Signaling]]
- [[_COMMUNITY_App Core & Security Model|App Core & Security Model]]
- [[_COMMUNITY_Room Lifecycle & Presence|Room Lifecycle & Presence]]
- [[_COMMUNITY_Claude Code Hook Config|Claude Code Hook Config]]

## God Nodes (most connected - your core abstractions)
1. `Room` - 9 edges
2. `File Transfer` - 6 edges
3. `dropzero P2P File Sharing App` - 4 edges
4. `Participant / Peer` - 4 edges
5. `Room QR Code` - 4 edges
6. `Share Link` - 4 edges
7. `Room Expiration` - 4 edges
8. `No Central File Storage` - 4 edges
9. `Unique Room Identifier` - 3 edges
10. `Direct Peer Connection` - 3 edges

## Surprising Connections (you probably didn't know these)
- `graphify PreToolUse Bash Hook` --references--> `dropzero P2P File Sharing App`  [INFERRED]
  .claude/settings.json → README.md
- `Signaling / Coordination Layer` --rationale_for--> `Room`  [EXTRACTED]
  CLAUDE.md → README.md
- `NAT Traversal` --rationale_for--> `Direct Peer Connection`  [EXTRACTED]
  CLAUDE.md → README.md
- `Room Lifecycle Management` --conceptually_related_to--> `Room Expiration`  [EXTRACTED]
  CLAUDE.md → README.md
- `Room Lifecycle Management` --conceptually_related_to--> `Participant Join/Leave Events`  [EXTRACTED]
  CLAUDE.md → README.md

## Hyperedges (group relationships)
- **End-to-End File Transfer Flow** — dropzero_readme_direct_connection, dropzero_readme_encryption, dropzero_readme_file_transfer, dropzero_readme_transfer_progress, dropzero_readme_no_central_storage [EXTRACTED 1.00]
- **Room Lifecycle Events** — dropzero_readme_room, dropzero_readme_join_leave_events, dropzero_readme_room_expiration, dropzero_readme_inactivity_timeout [EXTRACTED 1.00]
- **Room Creation and Join Mechanism** — dropzero_readme_room_identifier, dropzero_readme_qr_code, dropzero_readme_share_link, dropzero_readme_participant [EXTRACTED 1.00]

## Communities (6 total, 1 thin omitted)

### Community 0 - "File Transfer & Connectivity"
Cohesion: 0.33
Nodes (6): NAT Traversal, Direct Peer Connection, File Transfer, Parallel / Multiple File Transfers, Real-Time Transfer Progress, Transfer Interruption and Resume

### Community 1 - "Rooms & Join Mechanism"
Cohesion: 0.67
Nodes (6): Participant / Peer, Room QR Code, Room, Unique Room Identifier, Share Link, Temporary Collaboration Primitive

### Community 2 - "Privacy Constraints & Signaling"
Cohesion: 0.40
Nodes (5): Anti-Requirements (What It Is Not), Signaling / Coordination Layer, Inactivity Timeout, No User Accounts / No Permanent Identity, No Central File Storage

### Community 3 - "App Core & Security Model"
Cohesion: 0.50
Nodes (4): dropzero P2P File Sharing App, Encrypted Transfer, Security & Privacy Model, graphify PreToolUse Bash Hook

### Community 4 - "Room Lifecycle & Presence"
Cohesion: 0.67
Nodes (4): Room Lifecycle Management, Participant Join/Leave Events, Room-Scoped Presence / Online Status, Room Expiration

## Knowledge Gaps
- **6 isolated node(s):** `PreToolUse`, `Real-Time Transfer Progress`, `Transfer Interruption and Resume`, `Parallel / Multiple File Transfers`, `NAT Traversal` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Room` connect `Rooms & Join Mechanism` to `Privacy Constraints & Signaling`, `App Core & Security Model`, `Room Lifecycle & Presence`?**
  _High betweenness centrality (0.358) - this node is a cross-community bridge._
- **Why does `File Transfer` connect `File Transfer & Connectivity` to `Privacy Constraints & Signaling`, `App Core & Security Model`?**
  _High betweenness centrality (0.250) - this node is a cross-community bridge._
- **Why does `dropzero P2P File Sharing App` connect `App Core & Security Model` to `Rooms & Join Mechanism`, `Privacy Constraints & Signaling`?**
  _High betweenness centrality (0.168) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Room QR Code` (e.g. with `Unique Room Identifier` and `Share Link`) actually correct?**
  _`Room QR Code` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PreToolUse`, `Temporary Collaboration Primitive`, `Real-Time Transfer Progress` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._