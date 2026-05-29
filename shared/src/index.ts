// Shared types + game logic used by both client and server.
export const TICK_RATE = 20; // server simulation ticks per second

export * from "./maps";     // MAP_WIDTH/HEIGHT, Portal, MapDef, MAPS, START_MAP
export * from "./movement"; // SPEED, Input, Movable, stepMovement
