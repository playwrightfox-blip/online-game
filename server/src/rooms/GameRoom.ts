import { Room, Client } from "colyseus";
import { Schema, MapSchema, type } from "@colyseus/schema";
import { TICK_RATE, stepMovement, START_MAP } from "@game/shared";

// One player's synced state — keep minimal (only what clients render).
export class Player extends Schema {
  @type("number") x = 0;
  @type("number") y = 0;
  @type("string") map = START_MAP; // which map/zone the player is in
}

// Whole-room synced state.
export class GameState extends Schema {
  @type({ map: Player }) players = new MapSchema<Player>();
}

export class GameRoom extends Room<{ state: GameState }> {
  // Latest input per player — server-only, intentionally NOT synced.
  private inputs = new Map<string, { dx: number; dy: number }>();

  onCreate() {
    this.setState(new GameState());

    // Clients send INPUTS, never positions (authoritative server).
    this.onMessage("input", (client, data: { dx: number; dy: number }) => {
      this.inputs.set(client.sessionId, { dx: data.dx, dy: data.dy });
    });

    // Fixed-rate authoritative simulation, driven by the shared TICK_RATE.
    this.setSimulationInterval((deltaMs) => this.update(deltaMs), 1000 / TICK_RATE);
  }

  update(deltaMs: number) {
    const dt = deltaMs / 1000;
    this.state.players.forEach((player, sessionId) => {
      const input = this.inputs.get(sessionId);
      if (!input) return;
      stepMovement(player, input, dt);
    });
  }


  onJoin(client: Client) {
    const player = new Player();
    player.x = 100;
    player.y = 100;
    this.state.players.set(client.sessionId, player);
    console.log(client.sessionId, "joined");
  }

  onLeave(client: Client) {
    this.state.players.delete(client.sessionId);
    this.inputs.delete(client.sessionId);
    console.log(client.sessionId, "left");
  }
}
