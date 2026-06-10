# Alcovia

Offline-first focus and syllabus tracker with manual event-based sync, two-device simulation, and n8n notifications.

## Project Structure

```text
alcovia/
├── app/                    # React Native (Expo) frontend
│   └── src/
│       ├── screens/
│       ├── components/
│       ├── navigation/
│       ├── store/
│       ├── database/
│       ├── services/
│       ├── hooks/
│       ├── types/
│       ├── utils/
│       └── constants/
├── backend/                # Express API + sync engine
│   └── src/
│       ├── routes/
│       ├── controllers/
│       ├── services/
│       ├── sync/
│       ├── models/
│       ├── middleware/
│       ├── types/
│       ├── utils/
│       └── data/
├── n8n/                    # n8n setup notes
├── README.md
├── DECISIONS.md
└── n8n-workflow.json
```

## Prerequisites

- Node.js 18+
- npm
- (Optional) n8n for webhook notifications
- Expo Go or emulator for the mobile app

## Setup

### 1. Install dependencies

```bash
cd alcovia
npm install
```

### 2. Backend

```bash
cp backend/.env.example backend/.env
npm run backend
```

Backend runs at `http://localhost:3001`.

### 3. Frontend

```bash
cp app/.env.example app/.env
npm run app
```

Press `w` for web, or scan QR for Expo Go.

### 4. n8n (optional)

1. Import `n8n-workflow.json` into n8n.
2. Activate the workflow.
3. Set `N8N_WEBHOOK_URL=http://localhost:5678/webhook/session-complete` in `backend/.env`.
4. Restart the backend.

Without n8n, notifications are logged at `GET /api/notifications/log`.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/sync` | Process pending events, return server state |
| GET | `/api/students/:studentId/state` | Fetch current server state |
| POST | `/api/notifications/mock` | Mock notification sink (logs payload) |
| GET | `/api/notifications/log` | View logged notifications |

### Sync request

```json
{
  "studentId": "student-1",
  "deviceId": "device-1",
  "events": [
    {
      "eventId": "event-123",
      "deviceId": "device-1",
      "studentId": "student-1",
      "type": "task_update",
      "version": 3,
      "payload": { "taskId": "math-ch1-t1", "chapterId": "math-ch1", "title": "Linear equations", "state": "done" }
    }
  ]
}
```

## Features

### A. Focus Sessions

- Select 25–120 minutes.
- States: `running`, `completed`, `failed`.
- Failure reasons: `give_up`, `app_switch` (backgrounding the app).
- Completion awards coins, streak, and focus minutes (server-authoritative).

### B. Syllabus Progress

- Subject → Chapters → Tasks.
- Task states: `not_started` → `in_progress` → `done` (tap to cycle).
- Chapter progress = completed / total.
- Subject progress = average chapter progress.

### C. Two Devices

Use the **Dev Panel** to switch between `device-1` and `device-2`. Each has isolated AsyncStorage. Toggle offline, make changes, then sync to converge.

## Dev Panel

- **Go Online / Go Offline** — simulate connectivity.
- **Sync Now** — push pending events.
- View pending events, sync logs, stats, sessions, notifications.

## Example Test Scenarios

### Scenario 1: Offline session completion

1. Open app on `device-1`.
2. Dev Panel → Go Offline.
3. Start and complete a focus session.
4. Verify local coins/streak updated.
5. Go Online → Sync Now.
6. Verify server state matches; pending queue empty.

### Scenario 2: Concurrent task edits

1. `device-1` offline: mark `math-ch1-t1` as done.
2. `device-2` offline: mark same task as `in_progress`.
3. Bring `device-1` online and sync.
4. Bring `device-2` online and sync.
5. Both devices show the same task state (higher version wins).

### Scenario 3: Edit vs delete

1. `device-1` offline: delete `sci-ch1-t2`.
2. `device-2` offline: mark `sci-ch1-t2` done.
3. Sync both devices.
4. Task is either deleted or done — deterministic by version + deviceId tiebreak.

### Scenario 4: Duplicate rewards

1. Complete a session on `device-1` and sync.
2. Manually re-send the same `session_complete` event (or retry sync before ack).
3. Coins/streak increase only once.
4. Notification sent only once.

### Scenario 5: Two devices, two sessions

1. Each device completes a different session while offline.
2. Sync both.
3. Server shows both sessions; rewards applied once per session.

## Seed Data

Default syllabus (see `backend/src/data/seed.ts` and `app/src/database/seed.ts`):

- **Mathematics**
  - Algebra Basics: Linear equations, Quadratic equations
  - Geometry: Triangles
- **Science**
  - Physics: Newton laws, Energy

## Architecture Summary

See [DECISIONS.md](./DECISIONS.md) for conflict resolution, idempotency, and sync flow details.

```mermaid
sequenceDiagram
  participant D as Device
  participant S as Server
  participant N as n8n

  D->>D: Mutate local state + queue event
  D->>S: POST /api/sync (pending events)
  S->>S: Dedupe by eventId
  S->>S: Apply events (version merge)
  S->>S: Apply rewards (sessionId key)
  S->>N: Webhook (session complete)
  S-->>D: Server state
  D->>D: Reconcile + clear pending
```

## Scripts

```bash
npm run backend    # Start API (port 3001)
npm run app        # Start Expo
```
