import { makeNoise4D } from 'fast-simplex-noise';

import Level from '../../engine/level.interface';
import Tile, { TileType } from '../../engine/tile.class';
import RandomBuilder from './random.builder';

const TAU = Math.PI * 2;

export class LevelBuilder extends RandomBuilder {
	width: number;
	height: number;
	scale: number;
	tiles: Tile[] = [];

	constructor({
		seed,
		width,
		height,
		scale = 0.02,
	}: {
		seed: string;
		width: number;
		height: number;
		scale?: number;
	}) {
		super({ seed });
		this.width = width;
		this.height = height;
		this.scale = scale;
	}

	/**
	 * Seamless elevation: x and y are each mapped onto a circle and the pair is
	 * sampled from 4D noise (a flat torus), so the map wraps on both axes with no
	 * seam and no distortion. Circle radii keep `scale` as the noise frequency
	 * per tile, the same as a plain 2D noise lookup.
	 */
	generateElevation(): this {
		const noise4D = makeNoise4D(() => this.rng.random());
		const rx = (this.width * this.scale) / TAU;
		const ry = (this.height * this.scale) / TAU;
		this.tiles = [];

		for (let y = 0; y < this.height; y++) {
			const ay = (y / this.height) * TAU;
			const nz = ry * Math.cos(ay);
			const nw = ry * Math.sin(ay);

			for (let x = 0; x < this.width; x++) {
				const ax = (x / this.width) * TAU;
				const raw = noise4D(rx * Math.cos(ax), rx * Math.sin(ax), nz, nw);
				const elevation = Math.min(1, Math.max(0, (raw + 1) / 2));

				this.tiles.push({
					x,
					y,
					elevation,
					type: TileType.FLOOR,
					walkable: true,
					diggable: false,
				});
			}
		}

		return this;
	}

	build(): Level {
		return {
			tiles: this.tiles,
			width: this.width,
			height: this.height,
			currentPlayers: 0,
		};
	}
}
