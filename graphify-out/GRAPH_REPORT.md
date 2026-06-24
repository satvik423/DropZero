# Graph Report - dropzero  (2026-06-24)

## Corpus Check
- 29 files · ~8,731 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 228 nodes · 322 edges · 14 communities (11 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.78)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c2b96c0b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_File Transfer & Connectivity|File Transfer & Connectivity]]
- [[_COMMUNITY_Rooms & Join Mechanism|Rooms & Join Mechanism]]
- [[_COMMUNITY_Privacy Constraints & Signaling|Privacy Constraints & Signaling]]
- [[_COMMUNITY_App Core & Security Model|App Core & Security Model]]
- [[_COMMUNITY_Room Lifecycle & Presence|Room Lifecycle & Presence]]
- [[_COMMUNITY_Claude Code Hook Config|Claude Code Hook Config]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]

## God Nodes (most connected - your core abstractions)
1. `RoomConnection` - 25 edges
2. `compilerOptions` - 16 edges
3. `Project Document: Peer-to-Peer File Sharing App` - 13 edges
4. `Room` - 9 edges
5. `How it works` - 7 edges
6. `Button` - 6 edges
7. `Transfer` - 6 edges
8. `File Transfer` - 6 edges
9. `RoomState` - 5 edges
10. `SendTarget` - 5 edges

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

## Communities (14 total, 3 thin omitted)

### Community 0 - "File Transfer & Connectivity"
Cohesion: 0.12
Nodes (25): Anti-Requirements (What It Is Not), NAT Traversal, Room Lifecycle Management, Signaling / Coordination Layer, Direct Peer Connection, dropzero P2P File Sharing App, Encrypted Transfer, File Transfer (+17 more)

### Community 1 - "Rooms & Join Mechanism"
Cohesion: 0.09
Nodes (24): FEATURES, Landing(), STEPS, useRoom(), ADJECTIVES, ANIMALS, formatRoomCode(), genRoomCode() (+16 more)

### Community 2 - "Privacy Constraints & Signaling"
Cohesion: 0.07
Nodes (26): dependencies, next, qrcode, react, react-dom, ws, devDependencies, cross-env (+18 more)

### Community 3 - "App Core & Security Model"
Cohesion: 0.18
Nodes (4): formatBytes(), TransferPanel(), TransferRow(), ProgressBar()

### Community 4 - "Room Lifecycle & Presence"
Cohesion: 0.09
Nodes (22): 1. Create a room, 2. Invite participants, 3. Join the room, 4. Establish direct connections, 5. Encrypt and transfer files, 6. Room expiration, Creating and sharing a room, How it works (+14 more)

### Community 6 - "Community 6"
Cohesion: 0.12
Nodes (12): FileMeta, Peer, RoomConnection, RTC_CONFIG, ConnectionStatus, PeerInfo, RoomState, SendTarget (+4 more)

### Community 7 - "Community 7"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "Community 8"
Cohesion: 0.11
Nodes (17): app, broadcast(), Client, handle, id, ip, name, { pathname, query } (+9 more)

### Community 9 - "Community 9"
Cohesion: 0.22
Nodes (7): Architectural implications to keep in mind, Architecture, code:bash (npm install        # install deps), Commands, graphify, Stack, What the product is

### Community 10 - "Community 10"
Cohesion: 0.40
Nodes (3): inter, metadata, viewport

## Knowledge Gaps
- **106 isolated node(s):** `nextConfig`, `name`, `version`, `private`, `type` (+101 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Project Document: Peer-to-Peer File Sharing App` connect `Room Lifecycle & Presence` to `File Transfer & Connectivity`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Why does `Security model` connect `File Transfer & Connectivity` to `Room Lifecycle & Presence`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **What connects `nextConfig`, `name`, `version` to the rest of the system?**
  _107 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `File Transfer & Connectivity` be split into smaller, more focused modules?**
  _Cohesion score 0.11666666666666667 - nodes in this community are weakly interconnected._
- **Should `Rooms & Join Mechanism` be split into smaller, more focused modules?**
  _Cohesion score 0.0858974358974359 - nodes in this community are weakly interconnected._
- **Should `Privacy Constraints & Signaling` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Should `Room Lifecycle & Presence` be split into smaller, more focused modules?**
  _Cohesion score 0.08695652173913043 - nodes in this community are weakly interconnected._