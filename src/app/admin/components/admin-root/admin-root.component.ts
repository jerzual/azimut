import { ChangeDetectionStrategy, Component } from '@angular/core';

import { WorldDebugComponent } from '../world-debug/world-debug.component';

@Component({
	selector: 'app-admin-root',
	imports: [WorldDebugComponent],
	styles: `
		:host {
			display: block;
			height: 100%;
		}
	`,
	template: `<app-world-debug />`,
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminRootComponent {}
