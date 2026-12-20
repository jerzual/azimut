import {
	ChangeDetectionStrategy,
	Component,
	inject,
	signal,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { Game } from '../../models/game.model';
import { GameService } from '../../services/game.service';

@Component({
	selector: 'app-game',
	standalone: true,
	template: `
		<div class="game-info">
			<h2>Game</h2>
			@if (game()) {
				<p class="seed">Seed: {{ game()!.seed }}</p>
			}
		</div>
	`,
	styles: [
		`
			:host {
				display: flex;
				flex-direction: column;
				gap: 8px;
			}
			.game-info {
				color: #7ab793;
			}
			.seed {
				font-size: 0.8em;
				opacity: 0.7;
			}
		`,
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameComponent {
	private route = inject(ActivatedRoute);
	private gameService = inject(GameService);

	game = signal<Game | null>(null);

	constructor() {
		const seed = this.route.snapshot.paramMap.get('id')!;
		const { game } = this.gameService.newGame(seed);
		this.game.set(game);
	}
}
