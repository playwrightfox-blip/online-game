import { MAP_WIDTH, MAP_HEIGHT } from "./maps/types";
import { MAPS } from "./maps";

export const SPEED = 200; // pixels per second

// A movement input: a direction on each axis, each -1 | 0 | 1.
export interface Input {
  dx: number;
  dy: number;
}

// The minimal state stepMovement needs. The server's Player schema and the
// client's predicted player both structurally satisfy this.
export interface Movable {
  x: number;
  y: number;
  map: string;
}

// Advance one entity by one tick, mutating `state` in place. This is the ONE
// place the movement + map-travel rules live — the server runs it
// authoritatively, and the client will run the same function for prediction.
export function stepMovement(state: Movable, input: Input, dt: number): void {
  state.x += input.dx * SPEED * dt;
  state.y += input.dy * SPEED * dt;

  const def = MAPS[state.map];

  // Crossed an edge that has a portal? Travel, entering from the opposite side.
  // Otherwise that edge is a wall and the clamp below stops you.
  if (state.x > MAP_WIDTH && def.right) {
    state.map = def.right.to;
    state.x = 0;
  } else if (state.x < 0 && def.left) {
    state.map = def.left.to;
    state.x = MAP_WIDTH;
  } else if (state.y > MAP_HEIGHT && def.bottom) {
    state.map = def.bottom.to;
    state.y = 0;
  } else if (state.y < 0 && def.top) {
    state.map = def.top.to;
    state.y = MAP_HEIGHT;
  }

  // Any edge without a portal is a wall — clamp inside the map.
  state.x = Math.max(0, Math.min(MAP_WIDTH, state.x));
  state.y = Math.max(0, Math.min(MAP_HEIGHT, state.y));
}
