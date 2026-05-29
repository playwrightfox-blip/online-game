import type { MapDef } from "./types";
import { overworld } from "./overworld";
import { cave } from "./cave";

export * from "./types";

// The world registry, keyed by map id. To add a world: create its file, import
// it here, and add it to this object (then wire a portal to/from a neighbour).
export const MAPS: Record<string, MapDef> = {
  overworld,
  cave,
};

// Where new players spawn.
export const START_MAP = "overworld";
