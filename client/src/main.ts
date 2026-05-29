import Phaser from "phaser";
import { Client, Room, getStateCallbacks } from "@colyseus/sdk";
import { TICK_RATE, MAPS, START_MAP } from "@game/shared";

const SERVER_URL = "ws://localhost:2567";
const SEND_INTERVAL_MS = 1000 / TICK_RATE; // match the server's tick rate

class GameScene extends Phaser.Scene {
  private client = new Client(SERVER_URL);
  private room?: Room;
  // sessionId -> rendered rectangle
  private sprites = new Map<string, Phaser.GameObjects.Rectangle>();
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  // sessionId -> the synced player state (so we can read each one's .map)
  private players = new Map<string, any>();
  // which map *I* am currently viewing
  private myMap = START_MAP;
  private lastSent = 0;

  constructor() {
    super("game");
  }

  async create() {
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.cameras.main.setBackgroundColor(MAPS[this.myMap].color);

    this.room = await this.client.joinOrCreate("game");
    const $ = getStateCallbacks(this.room);

    // A player joined — draw a rectangle (green = me, blue = others).
    $(this.room.state).players.onAdd((player: any, sessionId: string) => {
      const isMe = sessionId === this.room!.sessionId;
      const rect = this.add.rectangle(player.x, player.y, 24, 24, isMe ? 0x44ff88 : 0x4488ff);
      this.sprites.set(sessionId, rect);
      this.players.set(sessionId, player);

      // Sync my view to my spawn map; others start hidden unless they share it.
      if (isMe) {
        this.myMap = player.map;
        this.refreshMaps();
      } else {
        rect.setVisible(player.map === this.myMap);
      }

      // Server moved this player — follow position, and react to map changes.
      $(player).onChange(() => {
        rect.x = player.x;
        rect.y = player.y;
        if (isMe && player.map !== this.myMap) {
          // I walked through a portal — recolor and re-evaluate who's visible.
          this.myMap = player.map;
          this.refreshMaps();
        } else {
          rect.setVisible(player.map === this.myMap);
        }
      });
    });

    // A player left — remove their rectangle and state.
    $(this.room.state).players.onRemove((_player: any, sessionId: string) => {
      this.sprites.get(sessionId)?.destroy();
      this.sprites.delete(sessionId);
      this.players.delete(sessionId);
    });
  }

  // Repaint the background for my current map and show only the players in it.
  private refreshMaps() {
    this.cameras.main.setBackgroundColor(MAPS[this.myMap].color);
    this.sprites.forEach((rect, sessionId) => {
      const player = this.players.get(sessionId);
      rect.setVisible(!!player && player.map === this.myMap);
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
