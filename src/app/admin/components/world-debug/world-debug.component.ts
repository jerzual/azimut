import {
	afterRenderEffect,
	ChangeDetectionStrategy,
	Component,
	computed,
	ElementRef,
	signal,
	viewChild,
} from '@angular/core';
import { nanoid } from 'nanoid';

import { elevationToRgb } from '../../../../engine/elevation-colors.const';
import CityBuilder from '../../../../world/builder/city.builder';
import {
	LOCAL_WORLD_SIZE,
	TILE_SIZE_METERS,
	TILES_PER_WORLD_PIXEL,
} from '../../../../world/world-scale.const';
import { SceneComponent } from '../../../scene/components/scene/scene.component';

/** Debug view of the generated world map (players never see it). */
@Component({
	selector: 'app-world-debug',
	imports: [SceneComponent],
	template: `
		<section class="panel">
			<h2>World debug</h2>
			<label>
				Seed
				<input
					[value]="seed()"
					(change)="seed.set($any($event.target).value)"
				/>
			</label>
			<button type="button" (click)="reroll()">New seed</button>
			<label>
				<input
					type="checkbox"
					[checked]="tiled()"
					(change)="tiled.set(!tiled())"
				/>
				Tile 2×2 (check seams)
			</label>
			<canvas #map class="map"></canvas>
			<dl class="scale">
				<dt>1 map px</dt>
				<dd>
					{{ tilesPerPixel }}×{{ tilesPerPixel }} tiles ≈ {{ pixelMeters }} m
				</dd>
				<dt>Local grid</dt>
				<dd>{{ localSize }}×{{ localSize }} tiles</dd>
				<dt>Wraps every</dt>
				<dd>≈ {{ worldKm }} km</dd>
			</dl>
		</section>
		<app-scene class="scene" [terrain]="terrain()" />
	`,
	styles: `
		:host {
			display: flex;
			height: 100%;
			pointer-events: auto;
			color: #7ab793;
		}
		.panel {
			display: flex;
			flex-direction: column;
			gap: 8px;
			padding: 8px;
			width: 520px;
			overflow: auto;
		}
		.map {
			width: 512px;
			aspect-ratio: 1;
			image-rendering: pixelated;
		}
		.scale {
			display: grid;
			grid-template-columns: auto 1fr;
			gap: 2px 8px;
			font-size: 0.8em;
		}
		.scene {
			flex: 1;
		}
	`,
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorldDebugComponent {
	readonly tilesPerPixel = TILES_PER_WORLD_PIXEL;
	readonly localSize = LOCAL_WORLD_SIZE;
	readonly pixelMeters = TILES_PER_WORLD_PIXEL * TILE_SIZE_METERS;
	readonly worldKm = ((LOCAL_WORLD_SIZE * TILE_SIZE_METERS) / 1000).toFixed(1);

	seed = signal(nanoid());
	tiled = signal(true);
	map = viewChild.required<ElementRef<HTMLCanvasElement>>('map');

	city = computed(() =>
		new CityBuilder({ seed: this.seed() })
			.generateTerrain()
			.placeBiomes()
			.build(),
	);
	terrain = computed(() => this.city().levels[0] ?? null);

	constructor() {
		afterRenderEffect(() => this.drawMap());
	}

	reroll() {
		this.seed.set(nanoid());
	}

	private drawMap() {
		const terrain = this.terrain();
		const repeat = this.tiled() ? 2 : 1;
		const canvas = this.map().nativeElement;
		const ctx = canvas.getContext('2d');
		if (!terrain || !ctx) return;

		const { width, height, tiles } = terrain;
		canvas.width = width * repeat;
		canvas.height = height * repeat;

		const image = ctx.createImageData(width, height);
		for (const tile of tiles) {
			const i = (tile.y * width + tile.x) * 4;
			const [r, g, b] = elevationToRgb(tile.elevation ?? 0);
			image.data.set([r, g, b, 255], i);
		}
		for (let ty = 0; ty < repeat; ty++) {
			for (let tx = 0; tx < repeat; tx++) {
				ctx.putImageData(image, tx * width, ty * height);
			}
		}
	}
}
