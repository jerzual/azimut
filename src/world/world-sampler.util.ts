import Level from '../engine/level.interface';
import { TILES_PER_WORLD_PIXEL, wrap } from './world-scale.const';

/**
 * Elevation at a fractional world-map position, bilinearly interpolated and
 * wrapped on both axes (any coordinate, including negative, is valid).
 * Pixel centers sit on integer coordinates.
 */
export function elevationAt(
	level: Level,
	worldX: number,
	worldY: number,
): number {
	const { width, height, tiles } = level;
	const x0 = Math.floor(worldX);
	const y0 = Math.floor(worldY);
	const fx = worldX - x0;
	const fy = worldY - y0;

	const at = (x: number, y: number) =>
		tiles[wrap(y, height) * width + wrap(x, width)].elevation ?? 0;

	const top = at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx;
	const bottom = at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx;
	return top * (1 - fy) + bottom * fy;
}

/**
 * Elevation of a local (player-scale) tile. Each world pixel covers
 * TILES_PER_WORLD_PIXEL² local tiles; the tile center is sampled so tiles
 * blend smoothly across world pixel boundaries.
 */
export function localTileElevation(
	level: Level,
	tileX: number,
	tileY: number,
): number {
	const toWorld = (t: number) => (t + 0.5) / TILES_PER_WORLD_PIXEL - 0.5;
	return elevationAt(level, toWorld(tileX), toWorld(tileY));
}
