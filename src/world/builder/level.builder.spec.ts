import { describe, expect, it } from 'vitest';

import { LevelBuilder } from './level.builder';

describe('LevelBuilder', () => {
	const seed = 'test-seed';
	const width = 64;
	const height = 64;

	it('should generate tiles with correct grid dimensions', () => {
		const level = new LevelBuilder({ seed, width, height })
			.generateElevation()
			.build();

		expect(level.tiles.length).toBe(width * height);
		expect(level.width).toBe(width);
		expect(level.height).toBe(height);
	});

	it('should produce elevation values in [0, 1] range', () => {
		const level = new LevelBuilder({ seed, width, height })
			.generateElevation()
			.build();

		for (const tile of level.tiles) {
			expect(tile.elevation).toBeGreaterThanOrEqual(0);
			expect(tile.elevation).toBeLessThanOrEqual(1);
		}
	});

	it('should be deterministic with the same seed', () => {
		const level1 = new LevelBuilder({ seed, width, height })
			.generateElevation()
			.build();
		const level2 = new LevelBuilder({ seed, width, height })
			.generateElevation()
			.build();

		for (let i = 0; i < level1.tiles.length; i++) {
			expect(level1.tiles[i].elevation).toBe(level2.tiles[i].elevation);
		}
	});

	it('should tile seamlessly on both axes', () => {
		const size = 128;
		const level = new LevelBuilder({ seed, width: size, height: size })
			.generateElevation()
			.build();
		const e = (x: number, y: number) =>
			level.tiles[(y % size) * size + (x % size)].elevation ?? 0;

		let maxInner = 0;
		let maxSeam = 0;
		for (let i = 0; i < size; i++) {
			for (let j = 0; j < size - 1; j++) {
				maxInner = Math.max(
					maxInner,
					Math.abs(e(j, i) - e(j + 1, i)),
					Math.abs(e(i, j) - e(i, j + 1)),
				);
			}
			maxSeam = Math.max(
				maxSeam,
				Math.abs(e(size - 1, i) - e(0, i)),
				Math.abs(e(i, size - 1) - e(i, 0)),
			);
		}

		expect(maxSeam).toBeLessThanOrEqual(maxInner);
	});

	it('should produce different output for different seeds', () => {
		const level1 = new LevelBuilder({ seed: 'seed-a', width, height })
			.generateElevation()
			.build();
		const level2 = new LevelBuilder({ seed: 'seed-b', width, height })
			.generateElevation()
			.build();

		const hasDifference = level1.tiles.some(
			(tile, i) => tile.elevation !== level2.tiles[i].elevation,
		);
		expect(hasDifference).toBe(true);
	});
});
