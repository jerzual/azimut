/**
 * World scale.
 *
 * The world map is a seamless (toroidal) WORLD_SIZE × WORLD_SIZE grid: it wraps
 * on both axes, so it can be repeated to fake an infinite world while players
 * always stay inside the base square.
 *
 * Players never see the world map. They play on a local isometric grid where
 * each world pixel expands to TILES_PER_WORLD_PIXEL × TILES_PER_WORLD_PIXEL
 * tiles. A power of two keeps world/local conversions to shifts and masks and
 * maps one world pixel to one local chunk.
 *
 * With ~1.5 m per local tile (one character per tile), a world pixel is ~24 m
 * (about a street plus a row of buildings) and the world wraps every ~12 km.
 */
export const WORLD_SIZE = 512;
export const TILES_PER_WORLD_PIXEL = 16;
export const LOCAL_WORLD_SIZE = WORLD_SIZE * TILES_PER_WORLD_PIXEL;
export const TILE_SIZE_METERS = 1.5;

/** Wraps any coordinate (negative included) into [0, size). */
export function wrap(value: number, size: number = WORLD_SIZE): number {
	return ((value % size) + size) % size;
}
