# Online Multiplayer Game

A web-based, **real-time action** multiplayer game. Players connect from the browser and share an authoritative server-simulated world.

## Stack

| Layer | Tech | Role |
|-------|------|------|
| Language | **TypeScript** | Used on both client and server — share game logic/types |
| Server runtime | **Node.js** | Hosts the authoritative game server |
| Networking | **Colyseus** | Rooms, matchmaking, automatic delta state sync over WebSockets |
| Client rendering | **Phaser 3** | 2D rendering, input, animation, physics |
| Client networking | **colyseus.js** | Connects to rooms, receives synced state |
| Build/dev | **Vite** (client), **tsx**/**ts-node** (server) | Fast dev server + TS execution |

If the game goes 3D later: swap Phaser for **Three.js** or **Babylon.js**.
If sub-50ms twitch latency is ever required: consider **Geckos.io** (WebRTC/UDP) instead of Colyseus WebSockets.

## Architecture principles

- **Authoritative server.** The server runs the one true simulation. Clients send *inputs*, never positions. The server validates everything → prevents cheating.
- **Client-side prediction.** The local player moves immediately on input, then reconciles when the server confirms — otherwise movement feels laggy.
- **Interpolation.** Other players' movement is smoothed between the server's periodic state updates.
- **Shared code.** Movement/collision logic lives in a shared module so the client can predict using the same rules the server enforces.

## Intended layout (once scaffolded)

```
online-game/
├── client/          # Phaser 3 + Vite + colyseus.js
│   └── src/
├── server/          # Colyseus rooms + authoritative game loop
│   └── src/
│       └── rooms/
├── shared/          # Types + game logic shared by client & server
└── package.json     # (workspaces, or separate per-package)
```

## Conventions

- TypeScript everywhere; prefer explicit types on network-facing schemas.
- Colyseus `Schema` classes define synced state — keep them minimal (sync only what clients need to render).
- Server tick rate and client send rate are tunable constants — keep them named, not magic numbers.

Do not under any circumstance edit any code. The developer would like to make all modifications himself.
