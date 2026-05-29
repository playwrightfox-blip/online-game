import type { MapDef } from "./types";

// Dark green. Walking off the left edge takes you back to the overworld.
export const cave: MapDef = {
  color: 0x1e3a1e,
  left: { to: "overworld" },
};
