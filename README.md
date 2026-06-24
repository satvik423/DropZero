# Project Document: Peer-to-Peer File Sharing App

## What it is

This project is an open-source file sharing application that allows people to exchange files directly between their devices through temporary rooms. The app is designed to be simple to use, requires no user accounts, and does not upload files to any central storage.

The core idea is:

* a user creates a temporary room
* the app generates a room QR code and share link
* other users join the room by scanning the QR code or opening the link
* once users are connected to the room, files can be shared directly between participants
* file contents stay between participating devices and are never stored on a central server
* rooms automatically expire after a period of inactivity or when all participants leave

## What it is not

This project is not:

* a cloud storage service
* a file hosting platform
* an account-based social app
* a centralized transfer service
* a file marketplace
* a permanent messaging platform
* a contact management system

It is specifically a direct device-to-device file sharing tool built around temporary rooms.

## Main goals

The project is meant to provide:

* direct file sharing between people anywhere on the internet
* support for any file type
* support for sending multiple files at the same time
* encrypted transfers
* no dependency on file storage servers
* no user accounts
* temporary room-based collaboration
* a simple join flow using QR codes or share links
* fast setup with minimal user interaction

## How it works

### 1. Create a room

A user creates a new room.

The room exists temporarily and acts as a place where participants can connect and exchange files.

Each room receives:

* a unique room identifier
* a QR code
* a shareable link

### 2. Invite participants

The room creator shares the QR code or link through any communication channel.

Examples:

* messaging apps
* email
* social media
* direct QR scanning

### 3. Join the room

Participants scan the QR code or open the share link.

Once connected, they become active members of the room.

### 4. Establish direct connections

Participants establish direct connections with other members of the room.

All participants must be online and reachable for transfers to occur.

### 5. Encrypt and transfer files

Before transfer begins, file data is encrypted.

Files are transferred directly between participant devices.

The sender reads files locally.

The receiver writes files locally.

File contents are never uploaded to a central storage service.

### 6. Room expiration

Rooms are temporary.

A room is automatically removed when:

* all participants leave
* the room reaches its expiration time
* the room remains inactive for a configured period

Future transfers require creating a new room.

## User flow

### Creating and sharing a room

1. Open the app.
2. Create a room.
3. Receive a room QR code and share link.
4. Share the QR code or link.
5. Wait for participants to join.

### Joining a room

1. Open the app.
2. Scan the room QR code or open the room link.
3. Join the room.
4. View active room participants.

### Sharing files

1. Select one or more files.
2. Choose recipients or share with the room.
3. Start the transfer.
4. Participants receive transfer requests.
5. Transfers occur directly between devices.
6. Progress is displayed in real time.

### Receiving files

1. Accept an incoming transfer.
2. Receive encrypted file streams.
3. Save files locally.
4. Continue participating in the room until leaving or room expiration.

## Room behavior

Rooms are temporary collaboration spaces.

Rooms support:

* multiple participants
* multiple simultaneous transfers
* joining through QR codes
* joining through share links
* temporary membership
* automatic expiration

Rooms do not support:

* permanent membership
* contact lists
* friend systems
* long-term identity management

## Supported behavior

The app should support:

* single-file transfers
* multiple-file transfers
* parallel transfer of files when possible
* any file type
* large files
* transfer progress display
* transfer interruption and resume
* temporary rooms
* QR code based room sharing
* share-link based room sharing
* multiple room participants
* participant join and leave events
* automatic room expiration

## Online status

The app only tracks participants while they are inside an active room.

Within a room, users can see:

* who has joined
* who is currently connected
* who has left

The app does not maintain global online status outside of active rooms.

There are no permanent presence indicators and no user discovery features.

## Security model

The app should ensure that:

* file contents are encrypted before transfer
* only intended recipients can decrypt transferred data
* transfers remain private between participating devices
* room information is temporary
* expired rooms cannot be reused
* room membership is temporary
* no permanent peer identities are required
* no file contents are stored centrally

## What users should expect

Users should expect a simple workflow:

* create a room
* share a QR code or link
* let others join
* exchange files directly
* allow the room to expire when finished

Users should not expect:

* contact lists
* friend systems
* permanent identities
* permanent online status
* cloud backups
* server-side file recovery
* persistent rooms
* file storage after transfers complete

## Product promise

This project promises direct, encrypted, device-to-device file sharing through temporary rooms with no central file storage and no user accounts.

The emphasis is on privacy, simplicity, temporary collaboration, and independence from cloud infrastructure.

## Summary

This app is a room-based peer-to-peer file sharing system. A user creates a temporary room and shares a QR code or link with others. Participants join the room and exchange files directly between their devices using encrypted communication. No accounts, contact lists, permanent identities, or file storage servers are required. Rooms exist only temporarily and are automatically removed after use, keeping the experience simple, lightweight, and privacy-focused.

