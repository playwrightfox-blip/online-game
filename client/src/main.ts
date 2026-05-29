import Phaser from "phaser";
import { Client, Room, getStateCallbacks } from "@colyseus/sdk";
import { TICK_RATE } from "@game/shared";

const SERVER_URL = "ws://localhost:2567";
const SEND_INTERVAL_MS = 1000 / TICK_RATE; // match the server's tick rate

class GameScene extends Phaser.Scene {
  private client = new Client(SERVER_URL);
  private room?: Room;
  // sessionId -> rendered rectangle
  private sprites = new Map<string, Phaser.GameObjects.Rectangle>();
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private lastSent = 0;

  constructor() {
    super("game");
  }

  async create() {
    this.cursors = this.input.keyboard!.createCursorKeys();

    this.room = await this.client.joinOrCreate("game");
    const $ = getStateCallbacks(this.room);

    // A player joined — draw a rectangle (green = me, blue = others).
    $(this.room.state).players.onAdd((player: any, sessionId: string) => {
      const isMe = sessionId === this.room!.sessionId;
      const rect = this.add.rectangle(player.x, player.y, 24, 24, isMe ? 0x44ff88 : 0x4488ff);
      this.sprites.set(sessionId, rect);

      // Server moved this player — follow the authoritative position.
      $(player).onChange(() => {
        rect.x = player.x;
        rect.y = player.y;
      });
    });

    // A player left — remove their rectangle.
    $(this.room.state).players.onRemove((_player: any, sessionId: string) => {
      this.sprites.get(sessionId)?.destroy();
      this.sprites.delete(sessionId);
    });
  }

  update(time: number) {
    if (!this.room) return;
    // Throttle input sends to the shared tick rate (not every render frame).
    if (time - this.lastSent < SEND_INTERVAL_MS) return;
    this.lastSent = time;

    // Send INPUT (a direction), never a position — server stays authoritative.
    const dx = (this.cursors.right.isDown ? 1 : 0) - (this.cursors.left.isDown ? 1 : 0);
    const dy = (this.cursors.down.isDown ? 1 : 0) - (this.cursors.up.isDown ? 1 : 0);
    this.room.send("input", { dx, dy });
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  backgroundColor: "#1a1a2e",
  parent: "game",
  scene: GameScene,
});
