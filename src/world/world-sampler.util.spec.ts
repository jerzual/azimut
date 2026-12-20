import { describe, expect, it } from 'vitest';

import type Level from '../engine/level.interface';
import { TileType } from '../engine/tile.class';
import { LevelBuilder } from './builder/level.builder';
import { elevationAt, localTileElevation } from './world-sampler.util';
import {
	LOCAL_WORLD_SIZE,
	TILES_PER_WORLD_PIXEL,
	WORLD_SIZE,
	wrap,
} from './world-scale.const';

function gridLevel(
	width: number,
	height: number,
	f: (x: number, y: number) => number,
): Level {
	return {
		width,
		height,
		currentPlayers: 0,
		tiles: Array.from({ length: width * height }, (_, i) => {
			const x = i % width;
			const y = Math.floor(i / width);
			return {
				x,
				y,
				elevation: f(x, y),
				type: TileType.FLOOR,
				walkable: true,
				diggable: false,
			};
		}),
	};
}

describe('world scale', () => {
	it('should expand the world into a power-of-two local grid', () => {
		expect(LOCAL_WORLD_SIZE).toBe(WORLD_SIZE * TILES_PER_WORLD_PIXEL);
		expect(Math.log2(TILES_PER_WORLD_PIXEL) % 1).toBe(0);
	});

	it('should wrap negative and overflowing coordinates', () => {
		expect(wrap(-1, 512)).toBe(511);
		expect(wrap(512, 512)).toBe(0);
		expect(wrap(1027, 512)).toBe(3);
	});
});

describe('elevationAt', () => {
	const level = gridLevel(4, 4, (x, y) => (y * 4 + x) / 16);

	it('should return exact values on pixel centers', () => {
		expect(elevationAt(level, 2, 1)).toBe(6 / 16);
	});

	it('should interpolate between pixels', () => {
		expect(elevationAt(level, 0.5, 0)).toBeCloseTo(0.5 / 16);
	});

	it('should wrap around the edges', () => {
		expect(elevationAt(level, -1, -1)).toBe(elevationAt(level, 3, 3));
		expect(elevationAt(level, 4, 0)).toBe(elevationAt(level, 0, 0));
		// halfway across the seam between last and first column
		expect(elevationAt(level, 3.5, 0)).toBeCloseTo((3 / 16 + 0) / 2);
	});
});

describe('localTileElevation', () => {
	it('should be continuous across the world seam', () => {
		const level = new LevelBuilder({ seed: 'seam', width: 64, height: 64 })
			.generateElevation()
			.build();
		const local = 64 * TILES_PER_WORLD_PIXEL;

		const lastToFirst = Math.abs(
			localTileElevation(level, local - 1, 10) -
				localTileElevation(level, local, 10),
		);
		const neighbours = Math.abs(
			localTileElevation(level, 100, 10) - localTileElevation(level, 101, 10),
		);
		expect(lastToFirst).toBeLessThan(0.02);
		expect(neighbours).toBeLessThan(0.02);
		expect(localTileElevation(level, local, 10)).toBe(
			localTileElevation(level, 0, 10),
		);
	});
});
