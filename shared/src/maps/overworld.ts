import type { MapDef } from "./types";

// Dark blue. Walking off the right edge takes you to the cave.
export const overworld: MapDef = {
  color: 0x1a1a2e,
  right: { to: "cave" },
};
