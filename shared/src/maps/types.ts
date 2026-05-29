// Pixel size of every map. Uniform for now; could move onto MapDef per-world later.
export const MAP_WIDTH = 800;
export const MAP_HEIGHT = 600;

// A portal sitting on one edge of a map. Cross that edge and you arrive in map
// `to`, entering from the OPPOSITE edge (your perpendicular position is kept).
export interface Portal {
  to: string;
}

// One world. Any edge left undefined is a solid wall. `color` is the background
// shown while you're in this map (Phaser hex). Objects, spawns, etc. will be
// added to this interface — and to each world's file — as the worlds grow.
export interface MapDef {
  color: number;
  left?: Portal;
  right?: Portal;
  top?: Portal;
  bottom?: Portal;
}
