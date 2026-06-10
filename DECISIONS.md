# Architectural Decisions

## Event-Based Sync (No External Sync Engine)

We use a simple **event log + server reconciliation** model:

1. Device mutates local state optimistically.
2. Device appends a typed event to `pendingEvents`.
3. On sync, device POSTs all pending events.
4. Server applies events idempotently and returns authoritative state.
5. Device merges server state with local entities and clears acknowledged events.

This avoids Firebase, Replicache, CRDT libraries, and wall-clock timestamps.

---

## Version Numbers (Logical Clocks)

Each device maintains a monotonic `logicalClock` on its `StudentState`. Every mutation bumps the clock and stamps the resulting event/entity with that version.

**No wall-clock timestamps are used for conflict resolution.**

### Winner Selection

When two writes target the same entity:

1. Higher `version` wins.
2. If versions are equal, higher `deviceId` (lexicographic) wins.

This tiebreaker is deterministic and identical on client and server, so both devices always converge to the same outcome.

---

## Conflict Scenarios

### 1. Same task changed on both devices

Each `task_update` carries the task's new version. The server applies only the winning write using the rules above. The loser is ignored but its `eventId` is still recorded as processed (idempotent).

### 2. Task edited on one device, deleted on another

- `task_delete` and `task_update` both bump version on their device.
- Server compares versions with the same rules.
- Higher version wins: either the task reflects the edit, or it is removed.
- If versions tie, `deviceId` breaks the tie.

### 3. Duplicate sync messages

Server keeps a `processedEvents` set keyed by `eventId`. Re-sending the same event is a no-op.

Rewards use a second key: `session_complete:{sessionId}` so duplicate completion events cannot double-award coins/streak/minutes.

### 4. Out-of-order sync messages

Events are sorted by `(version, eventId)` before processing. If version 10 arrives before version 8:

- Version 10 applies first.
- Version 8 is stale and ignored (entity version already higher).

---

## Authority Model

| Data | Authority |
|------|-----------|
| Coins, streak, focus minutes | **Server** (reward keys prevent duplicates) |
| Sessions, tasks | **Merged** by version on reconcile |
| Notifications | **Server** (deduped by `eventId`) |

Client applies optimistic rewards locally for UX, then reconciles to server values on sync.

---

## Two-Device Simulation

AsyncStorage keys are namespaced: `alcovia:{deviceId}:{key}`.

The Dev Panel switches between `device-1` and `device-2` without reinstalling the app. Each device has independent local state and pending queues but shares the same `studentId` on the server.

---

## n8n Notifications

After a `session_complete` event is applied and rewards granted:

1. Backend builds message: `"Streak now N days, +50 coins"`.
2. Backend dedupes by `eventId` before enqueueing.
3. Webhook POST to n8n.
4. n8n workflow dedupes again by `eventId` (workflow static data).
5. n8n forwards to `/api/notifications/mock` for logging.

Even if the same session syncs twice, the user receives exactly one notification.

---

## Focus Session Timer (Demo)

Real sessions would run 25–120 minutes. For demos, the UI uses **10 seconds per minute** so completion can be tested quickly. Duration stored in events uses the selected minute value.

---

## Persistence

- **Client:** AsyncStorage (durable, offline-first).
- **Server:** JSON file (`backend/data/store.json`) for simplicity. Production would use SQLite/Postgres with the same event processor.

---

## Reasonable Defaults

- `COINS_PER_SESSION=50`
- `GRACE_PERIOD_SECONDS=5` reserved for future app-switch grace (currently immediate fail on background).
- Seed syllabus: Math + Science with sample chapters/tasks.
