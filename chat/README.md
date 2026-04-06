# Chat Service

Standalone NestJS WebSocket service for real-time event chat.

## Architecture

- **WebSocket gateway** using Socket.IO
- **Prisma** for persistence (shared PostgreSQL database)
- **Moderation** via HTTP call to the moderation service before broadcasting

## Events

| Event | Direction | Description |
|---|---|---|
| `join_event` | Client → Server | Join an event chat room |
| `joined` | Server → Client | Confirm room join |
| `chat_history` | Server → Client | Previous messages on join |
| `send_message` | Client → Server | Send a chat message |
| `new_message` | Server → Room | Broadcast new message |
| `message_blocked` | Server → Client | Message rejected by moderation |

## Running

```bash
cd chat
npm install
npx prisma generate
npm run dev
```

Runs on port `4001` by default (configurable via `CHAT_PORT`).

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `CHAT_PORT` | Port to listen on (default: 4001) |
| `MODERATION_URL` | URL of the moderation HTTP service |

## Tests

```bash
npm test
```
> Note: This service runs on port 4001.
